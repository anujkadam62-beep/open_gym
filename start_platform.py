#!/usr/bin/env python3
"""Unified launcher for the Loopveil multi-tenant platform.

Starts all services and monitors them cleanly:
- loopveil-backend/gateway.py (Unified API Gateway + backend + openGym API) :8000
- Loopveil_Studio/serve_web.py (Gym Owner & Front Desk Dashboard)          :8090
- loopveil-backend/serve_opengym.py (Member Web & PWA Application)         :8081
- Loopveil_CRM/serve_crm.py (Loopveil Internal Operator CRM)               :8095
"""
import argparse
import os
import signal
import subprocess
import sys
import time
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parent


def load_env_file(path: Path, env: dict):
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
        if key and key not in env:
            env[key] = val


def wait_for_http(url: str, timeout_s: float = 20.0) -> bool:
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                if resp.status < 500:
                    return True
        except Exception:
            pass
        time.sleep(0.35)
    return False


def main():
    parser = argparse.ArgumentParser(description="Start all Loopveil Platform services")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--gateway-port", type=int, default=8000)
    parser.add_argument("--studio-port", type=int, default=8090)
    parser.add_argument("--opengym-port", type=int, default=8081)
    parser.add_argument("--crm-port", type=int, default=8095)
    parser.add_argument("--production", action="store_true", help="Enforce production HTTPS and secret checks")
    args = parser.parse_args()

    env = os.environ.copy()
    load_env_file(ROOT / ".env", env)
    load_env_file(ROOT / "loopveil-backend" / ".env", env)
    if args.production:
        sys.path.insert(0, str(ROOT / "loopveil-backend"))
        import security_utils
        errs = security_utils.validate_production_config(env)
        if errs:
            parser.error("; ".join(errs))
        env.setdefault("LOOPVEIL_REQUIRE_MFA", "1")
    for env_path in (ROOT / ".env", ROOT / "loopveil-backend" / ".env"):
        if env_path.is_file():
            try:
                os.chmod(env_path, 0o600)
            except OSError:
                pass
    env.setdefault("LOOPVEIL_GATEWAY_HOST", args.host)
    env.setdefault("LOOPVEIL_GATEWAY_PORT", str(args.gateway_port))
    env.setdefault("LOOPVEIL_PUBLIC_ORIGIN", f"http://{args.host}:{args.studio_port}")
    env.setdefault("LOOPVEIL_CRM_ORIGIN", f"http://{args.host}:{args.crm_port}")
    if env["LOOPVEIL_PUBLIC_ORIGIN"].startswith("http://"):
        env.setdefault("LOOPVEIL_HTTPS", "0")
    env.setdefault("OPENGYM_PUBLIC_ORIGIN", f"http://{args.host}:{args.opengym_port}")
    env.setdefault("LOOPVEIL_OPENGYM_JOIN_URL", f"http://{args.host}:{args.opengym_port}/gym-link")

    gw_cmd = [
        sys.executable,
        str(ROOT / "loopveil-backend" / "gateway.py"),
        "--host",
        args.host,
        "--port",
        str(args.gateway_port),
    ]
    if args.production:
        gw_cmd.append("--production")

    specs = [
        (
            "gateway",
            gw_cmd,
            f"http://{args.host}:{args.gateway_port}/api/public/gyms",
        ),
        (
            "studio",
            [
                sys.executable,
                str(ROOT / "Loopveil_Studio" / "serve_web.py"),
                "--host",
                args.host,
                "--port",
                str(args.studio_port),
                "--api",
                f"http://{args.host}:{args.gateway_port}",
            ],
            f"http://{args.host}:{args.studio_port}/",
        ),
        (
            "opengym",
            [
                sys.executable,
                str(ROOT / "loopveil-backend" / "serve_opengym.py"),
                "--host",
                args.host,
                "--port",
                str(args.opengym_port),
                "--api",
                f"http://{args.host}:{args.gateway_port}",
            ],
            f"http://{args.host}:{args.opengym_port}/",
        ),
        (
            "crm",
            [
                sys.executable,
                str(ROOT / "Loopveil_CRM" / "serve_crm.py"),
                "--host",
                args.host,
                "--port",
                str(args.crm_port),
                "--gateway-host",
                args.host,
                "--gateway-port",
                str(args.gateway_port),
            ],
            f"http://{args.host}:{args.crm_port}/",
        ),
    ]

    procs = []
    stopping = False

    def shutdown(*_args):
        nonlocal stopping
        if stopping:
            return
        stopping = True
        print("\nStopping Loopveil services...")
        for name, proc in reversed(procs):
            if proc.poll() is None:
                proc.terminate()
        for name, proc in reversed(procs):
            if proc.poll() is None:
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    proc.kill()
        sys.exit(0)

    signal.signal(signal.SIGINT, shutdown)
    signal.signal(signal.SIGTERM, shutdown)

    for idx, (name, cmd, health_url) in enumerate(specs):
        proc = subprocess.Popen(cmd, cwd=str(ROOT), env=env)
        procs.append((name, proc))
        if not wait_for_http(health_url, timeout_s=25.0 if idx == 0 else 10.0):
            print(f"ERROR: {name} failed to become ready at {health_url}", file=sys.stderr)
            shutdown()
            sys.exit(1)

    print(
        f"""
Loopveil Multi-Tenant SaaS Platform Ready:
  Gym Owner & Reception Dashboard : http://{args.host}:{args.studio_port}
  Member Fitness Web / PWA App    : http://{args.host}:{args.opengym_port}
  Internal Operator CRM           : http://{args.host}:{args.crm_port}
  Shared API Gateway              : http://{args.host}:{args.gateway_port}

Create an internal CRM operator if needed:
  python3 loopveil-backend/server.py --init-operator
"""
    )

    while not stopping:
        for name, proc in procs:
            rc = proc.poll()
            if rc is not None:
                print(f"Service '{name}' exited with code {rc}", file=sys.stderr)
                shutdown()
                sys.exit(rc or 1)
        time.sleep(1.0)


if __name__ == "__main__":
    main()
