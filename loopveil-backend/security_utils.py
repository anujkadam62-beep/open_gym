"""Centralized security utilities for Loopveil backend services."""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import struct
from urllib.parse import urlparse

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerifyMismatchError

PASSWORD_HASHER = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1)

COMMON_PASSWORDS = frozenset({
    "password", "password123", "password1234", "1234567890", "123456789012",
    "qwertyuiop", "qwerty12345", "admin12345", "administrator", "welcome123",
    "letmein1234", "iloveyou123", "loopveil123", "changeme123", "passw0rd123",
    "gympassword", "fitness1234", "0000000000", "1111111111", "aaaaaaaaaa",
    "demopass!2026",
})

PLACEHOLDER_KEY_TOKENS = (
    "change-me", "changeme", "placeholder", "replace-with", "example",
    "your-secret", "dev-secret", "insecure", "test-secret",
)

DANGEROUS_IMAGE_MARKERS = (
    b"<script", b"</script", b"<?php", b"<svg", b"<html", b"javascript:",
    b"onerror=", b"onload=", b"<iframe",
)

SENSITIVE_KEY_NAMES = frozenset({
    "password", "pass", "current_password", "new_password", "confirm_password",
    "token", "access_token", "refresh_token", "csrf_token", "mfa_token",
    "secret", "mfa_secret", "mfa_secret_enc", "otp", "code", "recovery_code",
    "recovery_codes", "authorization", "cookie", "set-cookie", "client_secret",
    "smtp_password", "master_key", "invite", "invite_token", "bridge_token",
})


def hash_password(plain: str) -> str:
    """Hash a password using Argon2id with unique cryptographic salt."""
    return PASSWORD_HASHER.hash(plain)


def verify_password(plain: str, stored: str) -> bool:
    """Verify a password against Argon2id or legacy PBKDF2-SHA256 digests."""
    if not plain or not stored:
        return False
    if stored.startswith("$argon2"):
        try:
            return bool(PASSWORD_HASHER.verify(stored, plain))
        except (VerifyMismatchError, InvalidHashError):
            return False
    if ":" not in stored:
        return False
    salt, digest_hex = stored.split(":", 1)
    candidate = hashlib.pbkdf2_hmac("sha256", plain.encode("utf-8"), salt.encode("utf-8"), 260000).hex()
    return hmac.compare_digest(digest_hex, candidate)


def needs_password_rehash(stored: str) -> bool:
    """Return True when stored credential uses legacy hashing or outdated parameters."""
    if not stored or not stored.startswith("$argon2id$"):
        return True
    try:
        return bool(PASSWORD_HASHER.check_needs_rehash(stored))
    except InvalidHashError:
        return True


def is_common_password(plain: str, demo_mode: bool = False) -> bool:
    """Detect commonly compromised passwords while preserving passphrase freedom."""
    normalized = (plain or "").strip().lower()
    if normalized in COMMON_PASSWORDS:
        if demo_mode and normalized == "demopass!2026":
            return False
        return True
    return len(set(normalized)) <= 2 and len(normalized) >= 10


def derive_subkey(master_secret: bytes, label: str) -> bytes:
    """Derive a domain-separated 32-byte key from master secret."""
    return hmac.new(master_secret, label.encode("utf-8"), hashlib.sha256).digest()


def encrypt_secret(plaintext: str, master_secret: bytes, label: str = "loopveil-mfa-v1") -> str:
    """Encrypt and authenticate short sensitive strings at rest using HMAC-SHA256 CTR + EtM."""
    enc_key = derive_subkey(master_secret, f"{label}:enc")
    mac_key = derive_subkey(master_secret, f"{label}:mac")
    nonce = secrets.token_bytes(16)
    data = plaintext.encode("utf-8")
    stream = bytearray()
    counter = 0
    while len(stream) < len(data):
        block = hmac.new(enc_key, nonce + struct.pack(">I", counter), hashlib.sha256).digest()
        stream.extend(block)
        counter += 1
    ciphertext = bytes(a ^ b for a, b in zip(data, stream[: len(data)]))
    tag = hmac.new(mac_key, b"v1|" + nonce + ciphertext, hashlib.sha256).digest()
    return "v1:" + base64.urlsafe_b64encode(nonce + tag + ciphertext).decode("ascii")


def decrypt_secret(token: str, master_secret: bytes, label: str = "loopveil-mfa-v1") -> str:
    """Verify MAC and decrypt an authenticated secret created by encrypt_secret."""
    if not token or not token.startswith("v1:"):
        raise ValueError("Unsupported encrypted payload format")
    raw = base64.urlsafe_b64decode(token[3:].encode("ascii"))
    if len(raw) < 48:
        raise ValueError("Truncated encrypted payload")
    nonce, tag, ciphertext = raw[:16], raw[16:48], raw[48:]
    enc_key = derive_subkey(master_secret, f"{label}:enc")
    mac_key = derive_subkey(master_secret, f"{label}:mac")
    expected_tag = hmac.new(mac_key, b"v1|" + nonce + ciphertext, hashlib.sha256).digest()
    if not hmac.compare_digest(tag, expected_tag):
        raise ValueError("Secret authentication check failed")
    stream = bytearray()
    counter = 0
    while len(stream) < len(ciphertext):
        stream.extend(hmac.new(enc_key, nonce + struct.pack(">I", counter), hashlib.sha256).digest())
        counter += 1
    plaintext = bytes(a ^ b for a, b in zip(ciphertext, stream[: len(ciphertext)]))
    return plaintext.decode("utf-8")


def derive_csrf_token(csrf_secret: str, session_digest: str) -> str:
    """Compute session-bound HMAC CSRF token from per-session secret and token digest."""
    if not csrf_secret or not session_digest:
        return ""
    return hmac.new(csrf_secret.encode("utf-8"), session_digest.encode("utf-8"), hashlib.sha256).hexdigest()


def verify_csrf_token(csrf_secret: str, session_digest: str, provided: str) -> bool:
    """Validate session-bound CSRF token in constant time."""
    if not csrf_secret or not session_digest or not provided:
        return False
    expected = derive_csrf_token(csrf_secret, session_digest)
    return hmac.compare_digest(expected, str(provided).strip())


def _png_dimensions(raw: bytes) -> tuple[int, int] | None:
    if len(raw) < 24 or raw[:8] != b"\x89PNG\r\n\x1a\n" or raw[12:16] != b"IHDR":
        return None
    w, h = struct.unpack(">II", raw[16:24])
    return int(w), int(h)


def _jpeg_dimensions(raw: bytes) -> tuple[int, int] | None:
    if len(raw) < 4 or raw[:2] != b"\xff\xd8":
        return None
    pos = 2
    n = len(raw)
    while pos + 3 < n:
        if raw[pos] != 0xFF:
            pos += 1
            continue
        while pos < n and raw[pos] == 0xFF:
            pos += 1
        if pos >= n:
            break
        marker = raw[pos]
        pos += 1
        if marker in (0x01, 0xD0, 0xD1, 0xD2, 0xD3, 0xD4, 0xD5, 0xD6, 0xD7, 0xD8, 0xD9):
            continue
        if pos + 2 > n:
            break
        seg_len = struct.unpack(">H", raw[pos:pos + 2])[0]
        if seg_len < 2 or pos + seg_len > n:
            break
        if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
            if pos + 7 <= n:
                h, w = struct.unpack(">HH", raw[pos + 3:pos + 7])
                return int(w), int(h)
            break
        pos += seg_len
    return None


def _webp_dimensions(raw: bytes) -> tuple[int, int] | None:
    if len(raw) < 30 or raw[:4] != b"RIFF" or raw[8:12] != b"WEBP":
        return None
    chunk = raw[12:16]
    if chunk == b"VP8 " and len(raw) >= 30:
        w, h = struct.unpack("<HH", raw[26:30])
        return int(w & 0x3FFF), int(h & 0x3FFF)
    if chunk == b"VP8L" and len(raw) >= 25:
        bits = struct.unpack("<I", raw[21:25])[0]
        w = (bits & 0x3FFF) + 1
        h = ((bits >> 14) & 0x3FFF) + 1
        return int(w), int(h)
    if chunk == b"VP8X" and len(raw) >= 30:
        w = int.from_bytes(raw[24:27], "little") + 1
        h = int.from_bytes(raw[27:30], "little") + 1
        return w, h
    return None


def validate_decoded_image(kind: str, raw: bytes, max_bytes: int = 250000, max_dim: int = 4096, max_pixels: int = 16_000_000) -> tuple[int, int]:
    """Validate signature, pixel dimensions, decompression bounds, and absence of script polyglots."""
    if not raw or len(raw) > max_bytes:
        raise ValueError("Image exceeds size limit")
    lower = raw.lower()
    for marker in DANGEROUS_IMAGE_MARKERS:
        if marker in lower:
            raise ValueError("Unsupported active content inside image")
    dims = None
    if kind == "data:image/png;base64":
        dims = _png_dimensions(raw)
    elif kind == "data:image/jpeg;base64":
        dims = _jpeg_dimensions(raw)
    elif kind == "data:image/webp;base64":
        dims = _webp_dimensions(raw)
    if not dims:
        raise ValueError("Unsupported or malformed image header")
    w, h = dims
    if w <= 0 or h <= 0 or w > max_dim or h > max_dim or (w * h) > max_pixels:
        raise ValueError("Image dimensions exceed allowed limits")
    return w, h


def sanitize_log_line(text: str) -> str:
    """Strip CR/LF control chars and redact bearer tokens, cookies, and URL token parameters."""
    cleaned = re.sub(r"[\r\n\x00-\x1f\x7f]+", " ", str(text or ""))
    cleaned = re.sub(r"(?i)(Bearer\s+)[A-Za-z0-9._~+/=-]+", r"\1[REDACTED]", cleaned)
    cleaned = re.sub(
        r"(?i)\b(lv_auth|lv_crm_auth|lv_onboard|lv_csrf|gymsid|__Host-gymsid)=([^;\s]+)",
        r"\1=[REDACTED]",
        cleaned,
    )
    cleaned = re.sub(
        r"(?i)([?&](?:code|token|secret|invite|password|key)=)([^&\s]+)",
        r"\1[REDACTED]",
        cleaned,
    )
    cleaned = re.sub(r"(?i)otpauth://[^\s\"']+", "otpauth://[REDACTED]", cleaned)
    return cleaned


def redact_dict(data):
    """Recursively redact sensitive keys from dictionaries before logging."""
    if isinstance(data, dict):
        return {
            k: ("[REDACTED]" if str(k).lower() in SENSITIVE_KEY_NAMES else redact_dict(v))
            for k, v in data.items()
        }
    if isinstance(data, list):
        return [redact_dict(item) for item in data]
    if isinstance(data, str):
        return sanitize_log_line(data)
    return data


def harden_permissions(path, is_dir: bool = False):
    """Apply restrictive POSIX permissions (0700 dirs, 0600 files) where supported."""
    try:
        os.chmod(str(path), 0o700 if is_dir else 0o600)
    except OSError:
        pass


def validate_production_config(env: dict | None = None, demo_enabled: bool = False) -> list[str]:
    """Validate mandatory secret entropy and transport security flags for production mode."""
    cfg = os.environ if env is None else env
    errors = []
    if demo_enabled:
        errors.append("Demo mode cannot run in production")
    if cfg.get("LOOPVEIL_OPENGYM_LEGACY_KEY") == "1":
        errors.append("Legacy global openGym key cannot be enabled in production")
    master_key = (cfg.get("LOOPVEIL_MASTER_KEY") or "").strip()
    lower_mk = master_key.lower()
    if len(master_key) < 32 or any(tok in lower_mk for tok in PLACEHOLDER_KEY_TOKENS):
        errors.append("LOOPVEIL_MASTER_KEY must be a non-placeholder secret of at least 32 characters")
    if cfg.get("LOOPVEIL_HTTPS") != "1":
        errors.append("LOOPVEIL_HTTPS=1 is required in production")
    for var_name in ("LOOPVEIL_PUBLIC_ORIGIN", "LOOPVEIL_CRM_ORIGIN", "OPENGYM_PUBLIC_ORIGIN"):
        raw = (cfg.get(var_name) or "").strip()
        if not raw:
            continue
        parsed = urlparse(raw)
        if (
            parsed.scheme != "https"
            or not parsed.hostname
            or parsed.username
            or parsed.path not in ("", )
            or parsed.params
            or parsed.query
            or parsed.fragment
        ):
            errors.append(f"{var_name} must be a clean https:// origin with no path or trailing slash")
    return errors
