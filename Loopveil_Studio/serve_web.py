"""Static web server for Loopveil_Studio frontend proxying /api/* to the shared backend."""
import argparse
import http.client
import os
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

BASE = Path(__file__).resolve().parent
BACKEND_DIR = BASE.parent / "loopveil-backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))
import security_utils  # noqa: E402

WEB_DIR = BASE / "web"

ASSETS = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/forgot": ("index.html", "text/html; charset=utf-8"),
    "/reset": ("index.html", "text/html; charset=utf-8"),
    "/owner": ("index.html", "text/html; charset=utf-8"),
    "/join": ("index.html", "text/html; charset=utf-8"),
    "/signin": ("index.html", "text/html; charset=utf-8"),
    "/register": ("index.html", "text/html; charset=utf-8"),
    "/verify": ("index.html", "text/html; charset=utf-8"),
    "/setup": ("index.html", "text/html; charset=utf-8"),
    "/pending": ("index.html", "text/html; charset=utf-8"),
    "/account": ("index.html", "text/html; charset=utf-8"),
    "/terms": ("index.html", "text/html; charset=utf-8"),
    "/privacy": ("index.html", "text/html; charset=utf-8"),
    "/app.js": ("app.js", "application/javascript; charset=utf-8"),
    "/auth.js": ("auth.js", "application/javascript; charset=utf-8"),
    "/qr.js": ("qr.js", "application/javascript; charset=utf-8"),
    "/styles.css": ("styles.css", "text/css; charset=utf-8"),
    "/sw.js": ("sw.js", "application/javascript"),
    "/icon-192.png": ("icon-192.png", "image/png"),
    "/icon-512.png": ("icon-512.png", "image/png"),
    "/overview/overview.css": ("overview/overview.css", "text/css; charset=utf-8"),
    "/overview/overview.js": ("overview/overview.js", "application/javascript; charset=utf-8"),
    "/overview/barlow-condensed-600.woff2": ("overview/barlow-condensed-600.woff2", "font/woff2"),
}

HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade", "content-length",
}
FORWARDED_HOST_RE = re.compile(r"^[A-Za-z0-9.-]+(?::[0-9]{1,5})?$")


def _header_ci(headers, name: str) -> str:
    target = name.lower()
    for k, v in headers.items():
        if k.lower() == target:
            return v
    return ""


def _set_header_ci(headers: dict, name: str, value: str):
    target = name.lower()
    for k in [k for k in headers if k.lower() == target]:
        del headers[k]
    headers[name] = value


def restore_forwarded_headers(headers: dict, listen_port: int) -> dict:
    """Restore Origin/Host rewritten to loopback by a forwarding proxy (e.g. Codespaces tunnels)."""
    xf_host = _header_ci(headers, "X-Forwarded-Host").split(",")[0].strip()
    xf_proto = (
        _header_ci(headers, "X-Forwarded-Proto") or _header_ci(headers, "X-Forwarded-Scheme")
    ).split(",")[0].strip().lower()
    if xf_proto not in ("http", "https") or not FORWARDED_HOST_RE.match(xf_host):
        return headers

    local_hosts = {f"localhost:{listen_port}", f"127.0.0.1:{listen_port}"}
    if listen_port in (80, 443):
        local_hosts.update({"localhost", "127.0.0.1"})

    host = _header_ci(headers, "Host").strip().lower()
    if host not in local_hosts:
        return headers

    forwarded_origin = f"{xf_proto}://{xf_host}"
    origin = _header_ci(headers, "Origin").strip().rstrip("/")
    local_origins = {f"http://{h}" for h in local_hosts} | {f"https://{h}" for h in local_hosts}
    if origin.lower() not in local_origins:
        return headers

    sec_fetch_site = _header_ci(headers, "Sec-Fetch-Site").strip().lower()
    if sec_fetch_site and sec_fetch_site != "same-origin":
        return headers

    referer = _header_ci(headers, "Referer").strip()
    if referer:
        parsed_ref = urlparse(referer)
        ref_origin = f"{parsed_ref.scheme}://{parsed_ref.netloc}".lower() if parsed_ref.scheme and parsed_ref.netloc else ""
        if ref_origin != forwarded_origin.lower():
            return headers
    elif sec_fetch_site != "same-origin":
        return headers

    updated = dict(headers)
    _set_header_ci(updated, "Origin", forwarded_origin)
    _set_header_ci(updated, "Host", xf_host)
    return updated


def make_handler(api_host: str, api_port: int):
    class WebHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def _security_headers(self):
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()")
            self.send_header("Cross-Origin-Opener-Policy", "same-origin")
            if os.environ.get("LOOPVEIL_HTTPS") == "1":
                self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
            self.send_header(
                "Content-Security-Policy",
                "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
                "connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
            )

        def log_message(self, fmt, *args):
            safe = security_utils.sanitize_log_line(fmt % args)
            safe_addr = security_utils.sanitize_log_line(self.address_string())
            sys.stdout.write(f"[loopveil-web] {safe_addr} {safe}\n")
            sys.stdout.flush()

        def _proxy_api(self):
            if self.headers.get("Transfer-Encoding"):
                raw = b'{"error":"Transfer-Encoding is not supported"}'
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
                return
            raw_len = (self.headers.get("Content-Length") or "0").strip()
            if not re.fullmatch(r"[0-9]{1,8}", raw_len) or int(raw_len) > 10_000_000:
                raw = b'{"error":"Invalid request size"}'
                self.send_response(413)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
                return
            length = int(raw_len)
            body = self.rfile.read(length) if length > 0 else None
            headers = {k: v for k, v in self.headers.items() if k.lower() not in HOP_BY_HOP}
            headers = restore_forwarded_headers(headers, self.server.server_port)
            for k in [k for k in headers if k.lower().startswith("x-forwarded-") or k.lower() in ("forwarded", "x-real-ip")]:
                del headers[k]
            _set_header_ci(headers, "X-App-Target", "loopveil")
            if body is not None:
                headers["Content-Length"] = str(len(body))
            conn = http.client.HTTPConnection(api_host, api_port, timeout=120)
            try:
                conn.request(self.command, self.path, body=body, headers=headers)
                resp = conn.getresponse()
                raw = resp.read()
                self.send_response(resp.status)
                for k, v in resp.headers.items():
                    kl = k.lower()
                    if kl in HOP_BY_HOP or kl == "set-cookie":
                        continue
                    self.send_header(k, v)
                for sc in resp.headers.get_all("Set-Cookie") or []:
                    self.send_header("Set-Cookie", sc)
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                if self.command != "HEAD" and raw:
                    self.wfile.write(raw)
            except Exception as exc:
                raw = f'{{"error":"Shared backend unreachable ({type(exc).__name__})"}}'.encode()
                self.send_response(502)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
            finally:
                conn.close()

        def _serve_asset(self):
            path = urlparse(self.path).path
            if path.startswith("/api/"):
                return self._proxy_api()
            entry = ASSETS.get(path)
            if not entry:
                raw = b'{"error":"Not found"}'
                self.send_response(404)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
                return
            rel, ctype = entry
            data = (WEB_DIR / rel).read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", "no-store" if rel.endswith((".html", ".js", ".css")) else "public, max-age=86400")
            self._security_headers()
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(data)

        def do_GET(self): self._serve_asset()
        def do_HEAD(self): self._serve_asset()
        def do_POST(self): self._proxy_api()
        def do_PUT(self): self._proxy_api()
        def do_DELETE(self): self._proxy_api()

    return WebHandler


def main():
    parser = argparse.ArgumentParser(description="Loopveil Studio frontend server backed by shared API gateway")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8090)
    parser.add_argument("--api", default=os.environ.get("LOOPVEIL_SHARED_API", "http://127.0.0.1:8000"))
    args = parser.parse_args()
    parsed = urlparse(args.api)
    api_host = parsed.hostname or "127.0.0.1"
    api_port = parsed.port or 8000
    httpd = ThreadingHTTPServer((args.host, args.port), make_handler(api_host, api_port))
    print(f"Loopveil Studio web serving on http://{args.host}:{httpd.server_port} -> {api_host}:{api_port}", flush=True)
    httpd.serve_forever()


if __name__ == "__main__":
    main()
