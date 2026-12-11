"""Tests for forwarded Origin/Host restoration in Loopveil_Studio/serve_web.py."""
import http.client
import json
import sys
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(STUDIO_DIR))
import serve_web  # noqa: E402


class RestoreForwardedHeadersTest(unittest.TestCase):
    PUBLIC_HOST = "supreme-rotary-phone-69xg7vxjj5gghx5wq-8090.app.github.dev"
    PUBLIC_ORIGIN = f"https://{PUBLIC_HOST}"

    def test_restores_codespaces_rewritten_origin_with_sec_fetch_site(self):
        headers = {
            "Host": "localhost:8090",
            "Origin": "http://localhost:8090",
            "Referer": f"{self.PUBLIC_ORIGIN}/",
            "Sec-Fetch-Site": "same-origin",
            "X-Forwarded-Host": self.PUBLIC_HOST,
            "X-Forwarded-Proto": "https",
        }
        out = serve_web.restore_forwarded_headers(headers, 8090)
        self.assertEqual(out["Origin"], self.PUBLIC_ORIGIN)
        self.assertEqual(out["Host"], self.PUBLIC_HOST)

    def test_restores_without_sec_fetch_site_when_referer_matches(self):
        headers = {
            "host": "127.0.0.1:8090",
            "origin": "http://127.0.0.1:8090",
            "referer": f"{self.PUBLIC_ORIGIN}/signin",
            "x-forwarded-host": self.PUBLIC_HOST,
            "x-forwarded-proto": "https",
        }
        out = serve_web.restore_forwarded_headers(headers, 8090)
        self.assertEqual(out["Origin"], self.PUBLIC_ORIGIN)
        self.assertEqual(out["Host"], self.PUBLIC_HOST)
        self.assertNotIn("origin", out)
        self.assertNotIn("host", out)

    def test_does_not_restore_wrong_origin(self):
        headers = {
            "Host": "localhost:8090",
            "Origin": "https://evil.example",
            "Sec-Fetch-Site": "same-origin",
            "X-Forwarded-Host": self.PUBLIC_HOST,
            "X-Forwarded-Proto": "https",
        }
        out = serve_web.restore_forwarded_headers(headers, 8090)
        self.assertEqual(out["Origin"], "https://evil.example")

    def test_does_not_restore_cross_site_or_same_site(self):
        for site in ("cross-site", "same-site", "none"):
            headers = {
                "Host": "localhost:8090",
                "Origin": "http://localhost:8090",
                "Sec-Fetch-Site": site,
                "X-Forwarded-Host": self.PUBLIC_HOST,
                "X-Forwarded-Proto": "https",
            }
            out = serve_web.restore_forwarded_headers(headers, 8090)
            self.assertEqual(out["Origin"], "http://localhost:8090")

    def test_does_not_restore_loopback_origin_without_same_origin_signal(self):
        headers = {
            "Host": "localhost:8090",
            "Origin": "http://localhost:8090",
            "X-Forwarded-Host": self.PUBLIC_HOST,
            "X-Forwarded-Proto": "https",
        }
        out = serve_web.restore_forwarded_headers(headers, 8090)
        self.assertEqual(out["Origin"], "http://localhost:8090")

    def test_does_not_restore_mismatched_referer(self):
        headers = {
            "Host": "localhost:8090",
            "Origin": "http://localhost:8090",
            "Referer": "https://evil.example/",
            "Sec-Fetch-Site": "same-origin",
            "X-Forwarded-Host": self.PUBLIC_HOST,
            "X-Forwarded-Proto": "https",
        }
        out = serve_web.restore_forwarded_headers(headers, 8090)
        self.assertEqual(out["Origin"], "http://localhost:8090")

    def test_does_not_restore_without_forwarded_headers(self):
        headers = {
            "Host": "localhost:8090",
            "Origin": "http://localhost:8090",
            "Sec-Fetch-Site": "same-origin",
        }
        out = serve_web.restore_forwarded_headers(headers, 8090)
        self.assertEqual(out["Origin"], "http://localhost:8090")

    def test_proxy_roundtrip_restores_origin(self):
        captured = {}

        class StubApi(BaseHTTPRequestHandler):
            def do_POST(self):
                captured["headers"] = {k.lower(): v for k, v in self.headers.items()}
                body = json.dumps({"ok": True}).encode()
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *args):
                pass

        api_srv = ThreadingHTTPServer(("127.0.0.1", 0), StubApi)
        threading.Thread(target=api_srv.serve_forever, daemon=True).start()
        self.addCleanup(api_srv.shutdown)
        self.addCleanup(api_srv.server_close)

        web_srv = ThreadingHTTPServer(
            ("127.0.0.1", 0),
            serve_web.make_handler("127.0.0.1", api_srv.server_port),
        )
        threading.Thread(target=web_srv.serve_forever, daemon=True).start()
        self.addCleanup(web_srv.shutdown)
        self.addCleanup(web_srv.server_close)

        port = web_srv.server_port
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
        self.addCleanup(conn.close)
        conn.request(
            "POST",
            "/api/login",
            body=b'{"email":"owner1@alpha.test","password":"wrong"}',
            headers={
                "Host": f"localhost:{port}",
                "Origin": f"http://localhost:{port}",
                "Referer": f"{self.PUBLIC_ORIGIN}/",
                "Sec-Fetch-Site": "same-origin",
                "X-Forwarded-Host": self.PUBLIC_HOST,
                "X-Forwarded-Proto": "https",
                "Content-Type": "application/json",
            },
        )
        resp = conn.getresponse()
        resp.read()
        self.assertEqual(resp.status, 200)
        self.assertEqual(captured["headers"]["origin"], self.PUBLIC_ORIGIN)
        self.assertEqual(captured["headers"]["host"], self.PUBLIC_HOST)
        self.assertEqual(captured["headers"]["x-app-target"], "loopveil")


if __name__ == "__main__":
    unittest.main()
