"""Static web server and API proxy for the standalone Loopveil Internal CRM."""
import argparse
import http.client
import mimetypes
import os
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent
BACKEND_DIR = ROOT.parent / "loopveil-backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))
import security_utils  # noqa: E402

WEB_DIR = ROOT / "web"
GATEWAY_HOST = os.environ.get("LOOPVEIL_GATEWAY_HOST", "127.0.0.1")
GATEWAY_PORT = int(os.environ.get("LOOPVEIL_GATEWAY_PORT", "8000"))

ALLOWED_PATHS = {
    "/": "index.html",
    "/index.html": "index.html",
    "/crm.css": "crm.css",
    "/crm.js": "crm.js",
    "/qr.js": "qr.js",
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


def make_handler(gw_host: str, gw_port: int):
    class CrmHandler(BaseHTTPRequestHandler):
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
            sys.stdout.write(f"[crm] {safe_addr} - {safe}\n")

        def _send_bytes(self, code: int, body: bytes, ctype: str, cache: str = "no-store"):
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Cache-Control", cache)
            self._security_headers()
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def _proxy_api(self):
            if self.headers.get("Transfer-Encoding"):
                return self._send_bytes(400, b'{"error":"Transfer-Encoding is not supported"}', "application/json; charset=utf-8")
            raw_len = (self.headers.get("Content-Length") or "0").strip()
            if not re.fullmatch(r"[0-9]{1,8}", raw_len) or int(raw_len) > 10_000_000:
                return self._send_bytes(413, b'{"error":"Invalid request size"}', "application/json; charset=utf-8")
            length = int(raw_len)
            body = self.rfile.read(length) if length > 0 else b""
            fwd_headers = {}
            for k in (
                "Content-Type", "Cookie", "Accept", "Origin", "Referer", "Sec-Fetch-Site",
                "Host", "X-Forwarded-Host", "X-Forwarded-Proto", "X-Forwarded-Scheme",
                "X-CSRF-Token", "User-Agent",
            ):
                v = self.headers.get(k)
                if v:
                    fwd_headers[k] = v
            fwd_headers = restore_forwarded_headers(fwd_headers, self.server.server_port)
            for k in [k for k in fwd_headers if k.lower().startswith("x-forwarded-") or k.lower() in ("forwarded", "x-real-ip")]:
                del fwd_headers[k]
            if "Host" not in fwd_headers:
                fwd_headers["Host"] = f"{gw_host}:{gw_port}"
            fwd_headers["X-App-Target"] = "loopveil"
            conn = http.client.HTTPConnection(gw_host, gw_port, timeout=30)
            try:
                conn.request(self.command, self.path, body=body, headers=fwd_headers)
                resp = conn.getresponse()
                data = resp.read()
                self.send_response(resp.status)
                for h, val in resp.getheaders():
                    if h.lower() in ("transfer-encoding", "connection", "content-length"):
                        continue
                    self.send_header(h, val)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                if self.command != "HEAD":
                    self.wfile.write(data)
            except Exception as exc:
                err = f'{{"error":"Gateway unavailable ({type(exc).__name__})"}}'.encode("utf-8")
                self._send_bytes(502, err, "application/json; charset=utf-8")
            finally:
                conn.close()

        def _handle(self):
            path = urlparse(self.path).path
            if path.startswith("/api/"):
                return self._proxy_api()
            if self.command not in ("GET", "HEAD"):
                return self._send_bytes(405, b'{"error":"Method not allowed"}', "application/json")
            rel = ALLOWED_PATHS.get(path)
            if not rel:
                return self._send_bytes(404, b"Not found", "text/plain; charset=utf-8")
            target = WEB_DIR / rel
            if not target.is_file():
                return self._send_bytes(404, b"Missing asset", "text/plain; charset=utf-8")
            ctype, _ = mimetypes.guess_type(str(target))
            return self._send_bytes(200, target.read_bytes(), f"{ctype or 'application/octet-stream'}; charset=utf-8")

        def do_GET(self):
            self._handle()

        def do_HEAD(self):
            self._handle()

        def do_POST(self):
            self._handle()

    return CrmHandler


def main():
    parser = argparse.ArgumentParser(description="Loopveil Internal CRM Web Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8095)
    parser.add_argument("--gateway-host", default=GATEWAY_HOST)
    parser.add_argument("--gateway-port", type=int, default=GATEWAY_PORT)
    args = parser.parse_args()
    srv = ThreadingHTTPServer((args.host, args.port), make_handler(args.gateway_host, args.gateway_port))
    print(f"Loopveil Internal CRM serving on http://{args.host}:{args.port} -> {args.gateway_host}:{args.gateway_port}")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
