"""Static web server for openGym frontend (dist/) proxying /api/* and /.well-known/* to the shared gateway."""
import argparse
import http.client
import mimetypes
import os
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

BASE = Path(__file__).resolve().parent
if str(BASE) not in sys.path:
    sys.path.insert(0, str(BASE))
import security_utils  # noqa: E402

ROOT = BASE.parent
DIST_DIR = (ROOT / "openGym" / "frontend" / "dist").resolve()
MEDIA_DIR = (ROOT / "openGym" / "catalogue" / "media").resolve()

HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade", "content-length",
}

MEDIA_NAME_RE = re.compile(r"^\d{4,5}\.(webp|mp4)$")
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
    if origin and origin.lower() not in local_origins:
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
    elif origin and sec_fetch_site != "same-origin":
        return headers
    updated = dict(headers)
    if origin:
        _set_header_ci(updated, "Origin", forwarded_origin)
    _set_header_ci(updated, "Host", xf_host)
    return updated


def make_handler(api_host: str, api_port: int):
    class OpenGymWebHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def _security_headers(self):
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Permissions-Policy", "microphone=(), geolocation=(), payment=()")
            self.send_header("Cross-Origin-Opener-Policy", "same-origin")
            if os.environ.get("LOOPVEIL_HTTPS") == "1":
                self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
            self.send_header(
                "Content-Security-Policy",
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                "img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; "
                "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
            )

        def log_message(self, fmt, *args):
            safe = security_utils.sanitize_log_line(fmt % args)
            safe_addr = security_utils.sanitize_log_line(self.address_string())
            sys.stdout.write(f"[opengym-web] {safe_addr} {safe}\n")
            sys.stdout.flush()

        def _proxy_api(self):
            if self.headers.get("Transfer-Encoding"):
                raw = b'{"error":"Transfer-Encoding is not supported"}'
                self.send_response(400)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(raw)
                return
            raw_len = (self.headers.get("Content-Length") or "0").strip()
            if not re.fullmatch(r"[0-9]{1,8}", raw_len) or int(raw_len) > 25_000_000:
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
            _set_header_ci(headers, "X-App-Target", "opengym")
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
                if self.command != "HEAD":
                    self.wfile.write(raw)
            finally:
                conn.close()

        def _send_file(self, file_path: Path, ctype: str, cache_control: str):
            data = file_path.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", cache_control)
            self._security_headers()
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(data)

        def _handle(self):
            path = urlparse(self.path).path
            if path.startswith("/api/") or path.startswith("/.well-known/"):
                return self._proxy_api()

            if self.command not in ("GET", "HEAD"):
                raw = b'{"error":"Method not allowed"}'
                self.send_response(405)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                return

            for prefix, sub, ext, ctype in (
                ("/exercise-media/still/", "still", ".webp", "image/webp"),
                ("/exercise-media/clip/", "clip", ".mp4", "video/mp4"),
            ):
                if path.startswith(prefix):
                    name = unquote(path[len(prefix):])
                    if not MEDIA_NAME_RE.match(name) or not name.endswith(ext):
                        self.send_error(404)
                        return
                    target = (MEDIA_DIR / sub / name).resolve()
                    if not target.is_relative_to(MEDIA_DIR) or not target.is_file():
                        self.send_error(404)
                        return
                    return self._send_file(target, ctype, "public, max-age=2592000, immutable")

            rel = path.lstrip("/")
            if rel.startswith("gym/") and not re.fullmatch(r"/gym/[a-z0-9-]+/?", path):
                stripped = rel[4:]
                if (DIST_DIR / stripped).resolve().is_relative_to(DIST_DIR) and (DIST_DIR / stripped).is_file():
                    rel = stripped

            if not rel or path in ("/", "/gym-link", "/gym", "/connect") or re.fullmatch(r"/gym/[a-z0-9-]+/?", path):
                target = DIST_DIR / "index.html"
                html = target.read_text(encoding="utf-8")
                if "<base " not in html:
                    html = html.replace("<head>", '<head><base href="/">', 1)
                data = html.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/html; charset=utf-8")
                self.send_header("Cache-Control", "no-cache")
                self._security_headers()
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(data)
                return

            candidate = (DIST_DIR / rel).resolve()
            if candidate.is_relative_to(DIST_DIR) and candidate.is_file():
                ctype, _ = mimetypes.guess_type(str(candidate))
                if not ctype:
                    ctype = "application/octet-stream"
                if ctype.startswith(("text/", "application/javascript", "application/json")):
                    ctype += "; charset=utf-8" if "charset" not in ctype else ""
                cache = "public, max-age=31536000, immutable" if "/assets/" in path else "no-cache"
                return self._send_file(candidate, ctype, cache)

            self.send_error(404)

        def do_GET(self): self._handle()
        def do_HEAD(self): self._handle()
        def do_POST(self): self._handle()
        def do_PUT(self): self._handle()
        def do_PATCH(self): self._handle()
        def do_DELETE(self): self._handle()
        def do_OPTIONS(self): self._handle()

    return OpenGymWebHandler


def main():
    parser = argparse.ArgumentParser(description="openGym frontend static+proxy server backed by shared API gateway")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--api", default=os.environ.get("LOOPVEIL_SHARED_API", "http://127.0.0.1:8000"))
    args = parser.parse_args()
    if not (DIST_DIR / "index.html").is_file():
        raise SystemExit(f"openGym frontend dist/ not found at {DIST_DIR}. Run npm run build in openGym/frontend first.")
    parsed = urlparse(args.api)
    api_host = parsed.hostname or "127.0.0.1"
    api_port = parsed.port or 8000
    httpd = ThreadingHTTPServer((args.host, args.port), make_handler(api_host, api_port))
    print(f"openGym web serving {DIST_DIR} on http://{args.host}:{httpd.server_port} -> {api_host}:{api_port}", flush=True)
    httpd.serve_forever()


if __name__ == "__main__":
    main()
