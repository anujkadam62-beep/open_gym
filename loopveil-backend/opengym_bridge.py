"""Configuration and server-to-server bridge for the trusted openGym fork adapter."""
import hashlib
import hmac
import json
import os
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


def _join_base():
    raw = os.environ.get("LOOPVEIL_OPENGYM_JOIN_URL", "").strip()
    if not raw:
        return None
    parsed = urlsplit(raw)
    is_loopback = parsed.hostname in ("127.0.0.1", "localhost", "::1")
    scheme_ok = parsed.scheme == "https" or (
        parsed.scheme == "http" and is_loopback and os.environ.get("LOOPVEIL_HTTPS") != "1"
    )
    if (scheme_ok and parsed.hostname and not parsed.username
            and not parsed.password and not parsed.query and not parsed.fragment):
        return parsed
    return None


def workspace_key(workspace_id):
    if not workspace_id:
        return None
    try:
        keys = json.loads(os.environ.get("LOOPVEIL_OPENGYM_WORKSPACE_KEYS", "{}"))
        if isinstance(keys, dict):
            key = keys.get(workspace_id)
            if isinstance(key, str) and len(key) >= 32:
                return key
    except ValueError:
        pass
    if os.environ.get("LOOPVEIL_OPENGYM_LEGACY_KEY") == "1":
        legacy = os.environ.get("LOOPVEIL_OPENGYM_SERVICE_KEY", "")
        if isinstance(legacy, str) and len(legacy) >= 32:
            return legacy
    master = os.environ.get("LOOPVEIL_MASTER_KEY", "").strip()
    if len(master) >= 32:
        return hmac.new(master.encode("utf-8"), ("loopveil-ws:" + str(workspace_id)).encode("utf-8"), hashlib.sha256).hexdigest()
    return None


def settings(workspace_id):
    parsed = _join_base()
    key = workspace_key(workspace_id)
    if parsed and key:
        return parsed, key
    return None


def authorized(workspace, header):
    config = settings(workspace)
    if not config or not isinstance(header, str):
        return False
    return hmac.compare_digest(header.encode("utf-8"), ("Bearer " + config[1]).encode("utf-8"))


def invite_token(workspace, gym_id, user_id, request_id):
    _, key = settings(workspace)
    message = ("loopveil-invitation\0" + gym_id + "\0" + user_id + "\0" + request_id).encode()
    return hmac.new(key.encode(), message, hashlib.sha256).hexdigest()


def invite_url(workspace_id, token):
    parsed, _ = settings(workspace_id)
    return urlunsplit(parsed._replace(query=urlencode({"workspace": workspace_id}),
                                     fragment=urlencode({"invitation": token})))


def gym_entry_url(slug):
    parsed = _join_base()
    if not parsed or not slug:
        return ""
    return urlunsplit(parsed._replace(path=f"/gym/{slug}", query="", fragment=""))


def _validated_internal_api_base(raw_base: str):
    parsed = urlsplit((raw_base or "").strip())
    is_loopback = parsed.hostname in ("127.0.0.1", "localhost", "::1")
    scheme_ok = parsed.scheme == "https" or (parsed.scheme == "http" and is_loopback)
    if not (scheme_ok and parsed.hostname and not parsed.username and not parsed.password and not parsed.query and not parsed.fragment):
        return None
    return f"{parsed.scheme}://{parsed.netloc}".rstrip("/")


def opengym_api_call(workspace_id, route_path, payload):
    """Server-to-server call from Loopveil to the openGym API for provisioning & sync."""
    api_base = _validated_internal_api_base(os.environ.get("LOOPVEIL_OPENGYM_API_URL") or "")
    key = workspace_key(workspace_id)
    if not api_base or not key:
        return {"ok": False, "skipped": True, "reason": "openGym internal API not configured or untrusted"}
    if not isinstance(route_path, str) or not route_path.startswith("/api/integration/"):
        return {"ok": False, "reason": "Invalid integration route"}
    body = json.dumps({**payload, "workspace_id": workspace_id}).encode("utf-8")
    req = Request(
        f"{api_base}{route_path}",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {key}",
        },
        method="POST",
    )
    try:
        with urlopen(req, timeout=8) as resp:
            raw = resp.read()
            return json.loads(raw.decode("utf-8")) if raw else {"ok": True}
    except HTTPError as err:
        raw = err.read()
        try:
            detail = json.loads(raw.decode("utf-8"))
            msg = detail.get("error") or str(err.code)
        except Exception:
            msg = f"HTTP {err.code}"
        return {"ok": False, "status": err.code, "reason": msg}
    except (URLError, OSError, ValueError) as err:
        return {"ok": False, "reason": str(err)}
