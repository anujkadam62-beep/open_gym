"""Shared multi-gym API entry point supervising Loopveil (Python) and openGym (Node).

Starts both runtimes as private loopback components and routes /api/* (and /.well-known/*)
requests to the right backend, disambiguating overlapping paths such as /api/login,
/api/logout, /api/health, and /api/data.
"""
import argparse
import http.client
import ipaddress
import json
import os
import re
import shutil
import signal
import socket
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

import security_utils

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
OPENGYM_API_DIR = ROOT / "openGym" / "api"

HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade", "content-length",
}
_GATEWAY_RATE = {}
_GATEWAY_RATE_LOCK = threading.Lock()
_AUTH_BURST_PATHS = frozenset({
    "/api/login", "/api/login/mfa", "/api/crm/login", "/api/crm/mfa/login",
    "/api/forgot", "/api/reset", "/api/account/register",
    "/api/login/password", "/api/register/password", "/api/login/password-reset",
})

LOOPVEIL_EXACT = {
    "/api/login", "/api/login/mfa", "/api/csrf",
    "/api/forgot", "/api/reset", "/api/change-password",
    "/api/account", "/api/onboarding", "/api/join", "/api/join/send-code",
    "/api/workspace", "/api/members", "/api/action",
    "/api/public/gym", "/api/public/gyms",
}
LOOPVEIL_PREFIXES = (
    "/api/account/register", "/api/account/resend", "/api/account/verify",
    "/api/account/profile", "/api/account/disconnect-google", "/api/account/revoke-sessions",
    "/api/account/mfa/", "/api/account/step-up",
    "/api/auth/google/", "/api/members/", "/api/receipts/",
    "/api/import-template/", "/api/import-rejected/",
    "/api/report-export/", "/api/export/", "/api/integration/",
    "/api/crm/", "/api/public/",
)
OPENGYM_EXACT = {
    "/api/me", "/api/config", "/api/logout/all",
    "/api/activity", "/api/nudge-check", "/api/my-gym",
    "/api/account/export",
    "/api/data/rev", "/api/trainer", "/api/sharing", "/api/gym", "/api/shared",
    "/api/gym/brand", "/api/gyms/public",
}
OPENGYM_PREFIXES = (
    "/api/register/", "/api/login/",
    "/api/account/passkeys", "/api/account/password", "/api/account/email",
    "/api/account/delete", "/api/account/device-link",
    "/api/device-link/", "/api/pair/", "/api/watch/", "/api/push/", "/api/media/",
    "/api/tokens", "/api/token/", "/api/oauth/", "/api/oidc/",
    "/api/member-auth/", "/api/admin/", "/api/trainer/", "/api/sharing/", "/api/gym/",
    "/api/integrations", "/api/coach/", "/api/shared/",
    "/api/calendar", "/api/my-gym/", "/.well-known/",
)


def load_env_file(path: Path):
    if not path.is_file():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in ("'", '"'):
            val = val[1:-1]
        if key and key not in os.environ:
            os.environ[key] = val


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def parse_cookies(header: str):
    names = set()
    for part in (header or "").split(";"):
        if "=" in part:
            names.add(part.split("=", 1)[0].strip())
    return names


def resolve_target(method: str, path: str, headers, lv_origin="", og_origin=""):
    if path in LOOPVEIL_EXACT or path.startswith(LOOPVEIL_PREFIXES):
        return "loopveil"
    if path in OPENGYM_EXACT or path.startswith(OPENGYM_PREFIXES):
        return "opengym"
    if path == "/api/data" and method == "PUT":
        return "opengym"

    if path in ("/api/health", "/api/logout", "/api/data"):
        explicit = (headers.get("X-App-Target") or "").strip().lower()
        if explicit in ("loopveil", "opengym"):
            return explicit

        origin = (headers.get("Origin") or "").strip().rstrip("/")
        referer = (headers.get("Referer") or "").strip()
        ref_origin = ""
        if referer:
            p = urlparse(referer)
            if p.scheme and p.netloc:
                ref_origin = f"{p.scheme}://{p.netloc}"

        lv_norm = (lv_origin or "").strip().rstrip("/")
        og_norm = (og_origin or "").strip().rstrip("/")
        for candidate in (origin, ref_origin):
            if not candidate:
                continue
            if lv_norm and candidate == lv_norm:
                return "loopveil"
            if og_norm and candidate == og_norm:
                return "opengym"

        auth = headers.get("Authorization") or ""
        cookies = parse_cookies(headers.get("Cookie") or "")
        has_og = auth.startswith("Bearer ") or "__Host-gymsid" in cookies or "gymsid" in cookies
        has_lv = "lv_auth" in cookies or "lv_onboard" in cookies
        if has_og and not has_lv:
            return "opengym"
        if has_lv and not has_og:
            return "loopveil"
        if path == "/api/health":
            return "both"
        return "opengym"
    return None


def _gateway_rate_allow(ip: str, path: str) -> bool:
    is_auth = path in _AUTH_BURST_PATHS or path.startswith("/api/integration/claim")
    bucket = "auth" if is_auth else "api"
    limit = int(os.environ.get("LOOPVEIL_GATEWAY_AUTH_LIMIT", "120")) if is_auth else int(os.environ.get("LOOPVEIL_GATEWAY_API_LIMIT", "600"))
    key = (bucket, ip)
    now_m = time.monotonic()
    with _GATEWAY_RATE_LOCK:
        if len(_GATEWAY_RATE) >= 10000:
            for k in tuple(_GATEWAY_RATE):
                if _GATEWAY_RATE[k][0] <= now_m:
                    _GATEWAY_RATE.pop(k, None)
            if key not in _GATEWAY_RATE and len(_GATEWAY_RATE) >= 10000:
                return False
        exp, count = _GATEWAY_RATE.get(key, (now_m + 60.0, 0))
        if exp <= now_m:
            exp, count = now_m + 60.0, 0
        _GATEWAY_RATE[key] = (exp, count + 1)
        return count < limit


def make_handler(lv_port: int, og_port: int, lv_origin: str, og_origin: str):
    class GatewayHandler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt, *args):
            # Keep gateway logs concise and free of tokens/private payload data.
            msg = security_utils.sanitize_log_line(fmt % args)
            sys.stdout.write(f"[gateway] {security_utils.sanitize_log_line(self.address_string())} {msg}\n")
            sys.stdout.flush()

        def _client_ip(self):
            peer = self.client_address[0]
            try:
                is_lb = ipaddress.ip_address(peer).is_loopback
            except ValueError:
                is_lb = False
            if os.environ.get("LOOPVEIL_TRUST_PROXY") == "1" and is_lb:
                forwarded = (self.headers.get("X-Forwarded-For") or "").split(",")[-1].strip()
                try:
                    return str(ipaddress.ip_address(forwarded))
                except ValueError:
                    pass
            return peer

        def _send_json(self, status: int, payload: dict):
            raw = json.dumps(payload).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            self.send_header("Referrer-Policy", "no-referrer")
            self.send_header("Cross-Origin-Opener-Policy", "same-origin")
            if os.environ.get("LOOPVEIL_HTTPS") == "1":
                self.send_header("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
            if status == 429:
                self.send_header("Retry-After", "60")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(raw)

        def _fetch_health(self, port: int):
            conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
            try:
                conn.request("GET", "/api/health")
                resp = conn.getresponse()
                body = resp.read()
                return resp.status, json.loads(body.decode("utf-8"))
            finally:
                conn.close()

        def _proxy(self, port: int):
            if self.headers.get("Transfer-Encoding"):
                return self._send_json(400, {"error": "Transfer-Encoding is not supported"})
            raw_len = self.headers.get("Content-Length") or "0"
            if not re.fullmatch(r"[0-9]{1,8}", raw_len.strip()):
                return self._send_json(400, {"error": "Invalid Content-Length"})
            length = int(raw_len.strip())
            if length > 25_000_000:
                return self._send_json(413, {"error": "Request entity too large"})
            body = self.rfile.read(length) if length > 0 else None
            out_headers = {}
            for k, v in self.headers.items():
                kl = k.lower()
                if kl in HOP_BY_HOP or kl == "x-app-target":
                    continue
                if kl.startswith("x-forwarded-") or kl in ("forwarded", "x-real-ip"):
                    continue
                out_headers[k] = v
            if body is not None:
                out_headers["Content-Length"] = str(len(body))
            out_headers["X-Forwarded-For"] = self._client_ip()

            conn = http.client.HTTPConnection("127.0.0.1", port, timeout=120)
            try:
                conn.request(self.command, self.path, body=body, headers=out_headers)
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
                self._send_json(502, {"error": f"Backend component unavailable ({type(exc).__name__})"})
            finally:
                conn.close()

        def _handle(self):
            if self.headers.get("Transfer-Encoding"):
                return self._send_json(400, {"error": "Transfer-Encoding is not supported"})
            parsed = urlparse(self.path)
            if self.command != "OPTIONS" and not _gateway_rate_allow(self._client_ip(), parsed.path):
                return self._send_json(429, {"error": "Too many requests. Please slow down."})
            target = resolve_target(self.command, parsed.path, self.headers, lv_origin, og_origin)
            if target == "both":
                try:
                    lv_status, lv_body = self._fetch_health(lv_port)
                    og_status, og_body = self._fetch_health(og_port)
                    ok = (lv_status == 200 and og_status == 200)
                    self._send_json(200 if ok else 503, {
                        "ok": bool(og_body.get("ok")) and ok,
                        "status": lv_body.get("status", "ok") if ok else "degraded",
                        "users": og_body.get("users", 0),
                        "writable": bool(og_body.get("writable")),
                        "loopveil": lv_body,
                        "opengym": og_body,
                    })
                except Exception as exc:
                    self._send_json(503, {"ok": False, "status": "unavailable", "error": type(exc).__name__})
                return
            if target == "loopveil":
                self._proxy(lv_port)
            elif target == "opengym":
                self._proxy(og_port)
            else:
                self._send_json(404, {"error": "Not found"})

        def do_GET(self): self._handle()
        def do_HEAD(self): self._handle()
        def do_POST(self): self._handle()
        def do_PUT(self): self._handle()
        def do_PATCH(self): self._handle()
        def do_DELETE(self): self._handle()
        def do_OPTIONS(self):
            # Forward OPTIONS only when targeting openGym routes; never forward Loopveil preflights.
            parsed = urlparse(self.path)
            target = resolve_target("OPTIONS", parsed.path, self.headers, lv_origin, og_origin)
            if target == "opengym":
                self._proxy(og_port)
                return
            status = 204 if (target in ("loopveil", "both") or parsed.path.startswith("/api/integration/")) else 404
            self.send_response(status)
            self.send_header("Content-Length", "0")
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("X-Frame-Options", "DENY")
            if status == 204:
                self.send_header("Allow", "GET, POST, OPTIONS")
            self.end_headers()

    return GatewayHandler


def wait_ready(port: int, name: str, proc: subprocess.Popen, timeout_s: float = 20.0):
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        if proc.poll() is not None:
            raise RuntimeError(f"{name} exited early with code {proc.returncode}")
        try:
            conn = http.client.HTTPConnection("127.0.0.1", port, timeout=1)
            conn.request("GET", "/api/health")
            r = conn.getresponse()
            r.read()
            conn.close()
            if r.status in (200, 503):
                return
        except OSError:
            pass
        time.sleep(0.15)
    raise RuntimeError(f"Timed out waiting for {name} on 127.0.0.1:{port}")


def main():
    load_env_file(ROOT / ".env")
    load_env_file(BASE / ".env")
    load_env_file(ROOT / "openGym" / ".env")

    parser = argparse.ArgumentParser(description="Shared multi-gym backend gateway (Loopveil + openGym)")
    parser.add_argument("--host", default=os.environ.get("GATEWAY_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("GATEWAY_PORT", "8000")))
    parser.add_argument("--loopveil-db", default=os.environ.get("LOOPVEIL_DB", str(BASE / "data" / "loopveil.db")))
    parser.add_argument("--opengym-data", default=os.environ.get("DATA_DIR", str(ROOT / "openGym" / "data")))
    parser.add_argument("--demo", action="store_true", help="Seed/run Loopveil in demo mode")
    parser.add_argument("--production", action="store_true", help="Enable Loopveil production checks")
    args = parser.parse_args()

    lv_port = int(os.environ.get("LOOPVEIL_INTERNAL_PORT") or 0) or free_port()
    og_port = int(os.environ.get("OPENGYM_INTERNAL_PORT") or 0) or free_port()
    while og_port == lv_port:
        og_port = free_port()

    if args.production:
        errs = security_utils.validate_production_config(os.environ, demo_enabled=args.demo)
        if errs:
            parser.error("; ".join(errs))

    shared_keys = os.environ.get("LOOPVEIL_WORKSPACE_KEYS") or os.environ.get("LOOPVEIL_OPENGYM_WORKSPACE_KEYS") or "{}"
    master_key = (os.environ.get("LOOPVEIL_MASTER_KEY") or "").strip()
    if len(master_key) < 32:
        if args.production:
            parser.error("Production requires LOOPVEIL_MASTER_KEY (>= 32 chars)")
        master_file = Path(args.loopveil_db).resolve().parent / "master_key"
        master_file.parent.mkdir(parents=True, exist_ok=True)
        security_utils.harden_permissions(master_file.parent, is_dir=True)
        if master_file.is_file():
            master_key = master_file.read_text(encoding="utf-8").strip()
        if len(master_key) < 32:
            import secrets
            master_key = secrets.token_hex(32)
            master_file.write_text(master_key, encoding="utf-8")
            security_utils.harden_permissions(master_file, is_dir=False)

    Path(args.opengym_data).mkdir(parents=True, exist_ok=True)
    Path(args.loopveil_db).parent.mkdir(parents=True, exist_ok=True)
    security_utils.harden_permissions(args.opengym_data, is_dir=True)
    security_utils.harden_permissions(Path(args.loopveil_db).parent, is_dir=True)

    lv_env = {
        **os.environ,
        "LOOPVEIL_DB": str(Path(args.loopveil_db).resolve()),
        "LOOPVEIL_WEB_DIR": os.environ.get("LOOPVEIL_WEB_DIR", str(ROOT / "Loopveil_Studio" / "web")),
        "LOOPVEIL_OPENGYM_WORKSPACE_KEYS": os.environ.get("LOOPVEIL_OPENGYM_WORKSPACE_KEYS") or shared_keys,
        "LOOPVEIL_MASTER_KEY": master_key,
        "LOOPVEIL_OPENGYM_API_URL": os.environ.get("LOOPVEIL_OPENGYM_API_URL") or f"http://127.0.0.1:{og_port}",
    }
    og_env = {
        **os.environ,
        "HOST": "127.0.0.1",
        "PORT": str(og_port),
        "DATA_DIR": str(Path(args.opengym_data).resolve()),
        "LOOPVEIL_URL": os.environ.get("LOOPVEIL_URL") or f"http://127.0.0.1:{lv_port}",
        "LOOPVEIL_WORKSPACE_KEYS": shared_keys,
        "LOOPVEIL_MASTER_KEY": master_key,
        "TRAINERS": os.environ.get("TRAINERS") or "on",
        "LOOPVEIL_COMMERCIAL": os.environ.get("LOOPVEIL_COMMERCIAL") or "1",
        "ALLOW_GUEST": "0" if os.environ.get("LOOPVEIL_ALLOW_STANDALONE_GUEST") != "1" else (os.environ.get("ALLOW_GUEST") or "1"),
    }

    lv_cmd = [
        sys.executable, "-u", str(BASE / "server.py"),
        "--host", "127.0.0.1", "--port", str(lv_port),
        "--db", str(Path(args.loopveil_db).resolve()),
    ]
    if args.demo:
        lv_cmd.append("--demo")
    if args.production:
        lv_cmd.append("--production")

    node_bin = shutil.which("node") or "node"
    og_cmd = [node_bin, str(OPENGYM_API_DIR / "server.js")]

    Path(args.opengym_data).mkdir(parents=True, exist_ok=True)
    Path(args.loopveil_db).parent.mkdir(parents=True, exist_ok=True)

    lv_proc = subprocess.Popen(lv_cmd, env=lv_env)
    og_proc = None
    try:
        og_proc = subprocess.Popen(og_cmd, cwd=str(OPENGYM_API_DIR), env=og_env)
        wait_ready(lv_port, "loopveil-python", lv_proc)
        wait_ready(og_port, "opengym-node", og_proc)
    except Exception:
        for p in (og_proc, lv_proc):
            if p and p.poll() is None:
                p.terminate()
        raise

    lv_origin = os.environ.get("LOOPVEIL_PUBLIC_ORIGIN", "")
    og_origin = os.environ.get("ORIGIN", "")
    handler = make_handler(lv_port, og_port, lv_origin, og_origin)
    class _ReuseGatewayServer(ThreadingHTTPServer):
        allow_reuse_address = True
    httpd = _ReuseGatewayServer((args.host, args.port), handler)

    stopping = False
    def shutdown(*_a):
        nonlocal stopping
        if stopping:
            return
        stopping = True
        threading_close = httpd.shutdown
        import threading
        threading.Thread(target=threading_close, daemon=True).start()

    signal.signal(signal.SIGTERM, shutdown)
    signal.signal(signal.SIGINT, shutdown)

    print(
        f"Shared Loopveil+openGym API gateway listening on http://{args.host}:{httpd.server_port} "
        f"(private loopveil=127.0.0.1:{lv_port}, opengym=127.0.0.1:{og_port})",
        flush=True,
    )
    try:
        httpd.serve_forever()
    finally:
        httpd.server_close()
        for p in (og_proc, lv_proc):
            if p and p.poll() is None:
                p.terminate()
                try:
                    p.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    p.kill()


if __name__ == "__main__":
    main()
