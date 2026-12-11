"""Google OIDC authorization code flow, with a server-only token exchange."""
import base64
import hashlib
import hmac
import json
import os
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

CALLBACK = "/api/auth/google/callback"
AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"
ISSUERS = {"accounts.google.com", "https://accounts.google.com"}


class VerificationError(Exception):
    pass


def settings():
    client = os.environ.get("LOOPVEIL_GOOGLE_CLIENT_ID", "")
    secret = os.environ.get("LOOPVEIL_GOOGLE_CLIENT_SECRET", "")
    origin = os.environ.get("LOOPVEIL_PUBLIC_ORIGIN", "")
    try:
        parsed = urlsplit(origin)
        secure = parsed.scheme == "https" and os.environ.get("LOOPVEIL_HTTPS") == "1"
        local = parsed.scheme == "http" and parsed.hostname in {"localhost", "127.0.0.1", "::1"}
        if not (client and secret and parsed.hostname and (secure or local)
                and not any((parsed.username, parsed.password, parsed.path, parsed.query, parsed.fragment))):
            return None
        from google.auth.transport import requests  # noqa: F401
        from google.oauth2 import id_token  # noqa: F401
    except (ImportError, ValueError):
        return None
    return client, secret, origin + CALLBACK


def authorization_url(config, state, nonce, verifier):
    client, _, redirect = config
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    return AUTHORIZATION_URL + "?" + urlencode({
        "client_id": client, "redirect_uri": redirect, "response_type": "code",
        "scope": "openid email profile", "state": state, "nonce": nonce,
        "code_challenge": challenge, "code_challenge_method": "S256", "prompt": "select_account",
    })


def verify_identity(token, audience, nonce_hash, transport=None):
    from google.auth.transport.requests import Request as GoogleRequest
    from google.oauth2 import id_token

    def bounded_request(*args, **kwargs):
        kwargs["timeout"] = 8
        return request(*args, **kwargs)

    request = transport or GoogleRequest()
    claims = id_token.verify_oauth2_token(token, bounded_request, audience=audience)
    nonce = claims.get("nonce")
    subject = claims.get("sub")
    email = claims.get("email")
    if (claims.get("iss") not in ISSUERS or claims.get("aud") != audience
            or claims.get("azp", audience) != audience
            or type(claims.get("exp")) is not int or type(claims.get("iat")) is not int
            or claims.get("email_verified") is not True
            or not isinstance(subject, str) or not 0 < len(subject) <= 255
            or not isinstance(email, str) or not 0 < len(email) <= 254
            or not isinstance(nonce, str) or not hmac.compare_digest(hashlib.sha256(nonce.encode()).hexdigest(), nonce_hash)):
        raise VerificationError("Google returned an incomplete identity")
    # Google is authoritative for Gmail and managed Workspace domains. A verified
    # external address can change ownership independently of a Google account.
    authoritative = email.lower().endswith("@gmail.com") or bool(claims.get("hd"))
    return {"subject": subject, "email": email, "name": claims.get("name"), "authoritative_email": authoritative}


def exchange_identity(config, code, verifier, nonce_hash):
    client, secret, redirect = config
    body = urlencode({
        "client_id": client, "client_secret": secret, "redirect_uri": redirect,
        "code": code, "code_verifier": verifier, "grant_type": "authorization_code",
    }).encode()
    request = Request(TOKEN_URL, body, {"Accept": "application/json"})
    with urlopen(request, timeout=8) as response:
        token = json.loads(response.read(65536))["id_token"]
    return verify_identity(token, client, nonce_hash)
