"""RFC 6238 TOTP Multi-Factor Authentication and hashed single-use recovery codes."""
import base64
import datetime as dt
import hashlib
import hmac
import json
import os
import pathlib
import secrets
import struct
import time
from urllib.parse import quote

import security_utils

TOTP_PERIOD_SECONDS = 30
TOTP_DIGITS = 6
TOTP_WINDOW_STEPS = 1
RECOVERY_CODE_COUNT = 8
RECOVERY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def load_master_key(db_path: pathlib.Path | str) -> bytes:
    """Resolve the master secret from LOOPVEIL_MASTER_KEY or the sibling master_key file."""
    env_master = (os.environ.get("LOOPVEIL_MASTER_KEY") or "").strip()
    if len(env_master) >= 16:
        return env_master.encode("utf-8")
    p = pathlib.Path(db_path)
    key_file = p if p.name == "master_key" else ((p if p.is_dir() else p.parent) / "master_key")
    if key_file.is_file():
        file_master = key_file.read_text(encoding="utf-8").strip()
        if len(file_master) >= 16:
            return file_master.encode("utf-8")
    raise RuntimeError(f"Master encryption key not found in LOOPVEIL_MASTER_KEY or {key_file}")


def _db_file_from_connection(c) -> pathlib.Path | None:
    try:
        for row in c.execute("PRAGMA database_list").fetchall():
            name = row[1] if not isinstance(row, dict) else row.get("name")
            file_path = row[2] if not isinstance(row, dict) else row.get("file")
            if name == "main" and file_path:
                return pathlib.Path(file_path)
    except Exception:
        return None
    return None


def get_mfa_encryption_key(c) -> bytes:
    """Resolve server-side secret key for encrypting stored TOTP secrets at rest."""
    master = (os.environ.get("LOOPVEIL_MASTER_KEY") or "").strip()
    if len(master) >= 16:
        return security_utils.derive_subkey(master.encode("utf-8"), "mfa-totp-key-v1")
    db_file = _db_file_from_connection(c)
    if db_file is not None:
        key_file = db_file.resolve().parent / "master_key"
        if key_file.is_file():
            file_master = key_file.read_text(encoding="utf-8").strip()
            if len(file_master) >= 16:
                return security_utils.derive_subkey(file_master.encode("utf-8"), "mfa-totp-key-v1")
        row = c.execute("SELECT value FROM installation_secrets WHERE name='mfa_totp'").fetchone()
        if row is not None:
            val = row["value"] if isinstance(row, dict) or hasattr(row, "keys") else row[0]
            return bytes(val)
        key_file.parent.mkdir(parents=True, exist_ok=True)
        security_utils.harden_permissions(key_file.parent, is_dir=True)
        generated = secrets.token_hex(32)
        key_file.write_text(generated, encoding="utf-8")
        security_utils.harden_permissions(key_file, is_dir=False)
        return security_utils.derive_subkey(generated.encode("utf-8"), "mfa-totp-key-v1")
    row = c.execute("SELECT value FROM installation_secrets WHERE name='mfa_totp'").fetchone()
    if row is None:
        raw = secrets.token_bytes(32)
        c.execute(
            "INSERT INTO installation_secrets(name, value) VALUES ('mfa_totp', ?)",
            (raw,),
        )
        return raw
    val = row["value"] if isinstance(row, dict) or hasattr(row, "keys") else row[0]
    return bytes(val)


def generate_totp_secret() -> str:
    """Generate a 160-bit Base32 TOTP shared secret without padding."""
    return base64.b32encode(secrets.token_bytes(20)).decode("ascii").rstrip("=")


def otpauth_uri(secret_b32: str, email: str, issuer: str = "Loopveil") -> str:
    """Build standard otpauth:// provisioning URI for authenticator apps."""
    label = f"{quote(issuer)}:{quote(email)}"
    return f"otpauth://totp/{label}?secret={secret_b32}&issuer={quote(issuer)}&algorithm=SHA1&digits={TOTP_DIGITS}&period={TOTP_PERIOD_SECONDS}"


def _decode_base32(secret_b32: str) -> bytes:
    clean = "".join(str(secret_b32 or "").split()).upper()
    pad = (-len(clean)) % 8
    return base64.b32decode(clean + ("=" * pad), casefold=True)


def totp_at_step(secret_b32: str, step: int) -> str:
    """Calculate 6-digit RFC 6238 TOTP code for an explicit time counter."""
    key = _decode_base32(secret_b32)
    msg = struct.pack(">Q", step)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    code_int = (struct.unpack(">I", digest[offset:offset + 4])[0] & 0x7FFFFFFF) % (10 ** TOTP_DIGITS)
    return str(code_int).zfill(TOTP_DIGITS)


def verify_totp_code(secret_b32: str, code: str, last_step: int = -1, now_epoch: int | None = None) -> int | None:
    """Verify a TOTP code with +-1 time step tolerance and strict monotonic anti-replay."""
    clean = "".join(c for c in str(code or "").strip() if c.isdigit())
    if len(clean) != TOTP_DIGITS:
        return None
    epoch = int(time.time()) if now_epoch is None else int(now_epoch)
    current_step = epoch // TOTP_PERIOD_SECONDS
    for delta in range(-TOTP_WINDOW_STEPS, TOTP_WINDOW_STEPS + 1):
        step = current_step + delta
        if step < 0 or step <= int(last_step if last_step is not None else -1):
            continue
        expected = totp_at_step(secret_b32, step)
        if hmac.compare_digest(expected, clean):
            return step
    return None


def _hash_recovery_code(normalized: str) -> str:
    salt = secrets.token_hex(12)
    digest = hashlib.sha256(f"{salt}:{normalized}".encode("utf-8")).hexdigest()
    return f"{salt}:{digest}"


def _normalize_recovery_code(raw: str) -> str:
    return "".join(ch for ch in str(raw or "").upper() if ch.isalnum())


def generate_recovery_codes(count: int = RECOVERY_CODE_COUNT) -> tuple[list[str], list[str]]:
    """Generate human-readable one-time recovery codes and salted SHA-256 digests."""
    plaintext = []
    hashed = []
    for _ in range(count):
        chars = "".join(secrets.choice(RECOVERY_ALPHABET) for _ in range(8))
        formatted = f"{chars[:4]}-{chars[4:]}"
        plaintext.append(formatted)
        hashed.append(_hash_recovery_code(chars))
    return plaintext, hashed


def consume_recovery_code(stored_json: str, candidate: str) -> tuple[bool, str]:
    """Verify and consume a single recovery code in constant time; return updated JSON."""
    normalized = _normalize_recovery_code(candidate)
    if len(normalized) < 8:
        return False, stored_json or "[]"
    try:
        items = json.loads(stored_json or "[]")
        if not isinstance(items, list):
            return False, "[]"
    except ValueError:
        return False, "[]"
    matched_idx = -1
    for idx, entry in enumerate(items):
        if not isinstance(entry, str) or ":" not in entry:
            continue
        salt, expected = entry.split(":", 1)
        got = hashlib.sha256(f"{salt}:{normalized}".encode("utf-8")).hexdigest()
        if hmac.compare_digest(got, expected):
            matched_idx = idx
    if matched_idx < 0:
        return False, stored_json or "[]"
    remaining = [entry for idx, entry in enumerate(items) if idx != matched_idx]
    return True, json.dumps(remaining)


def encrypt_totp_secret(c, secret_b32: str) -> str:
    return security_utils.encrypt_secret(secret_b32, get_mfa_encryption_key(c))


def decrypt_totp_secret(c, encrypted: str) -> str:
    return security_utils.decrypt_secret(encrypted, get_mfa_encryption_key(c))
