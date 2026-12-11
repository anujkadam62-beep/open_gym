"""Consistent, integrity-checked, optionally encrypted SQLite backup & restore.

Usage:
  python backup.py [database] [destination] [--encrypt]
  python backup.py --verify BACKUP
  python backup.py --restore BACKUP --to DESTINATION
"""
import argparse
import os
import pathlib
import datetime
import sqlite3
import sys

BASE = pathlib.Path(__file__).resolve().parent
if str(BASE) not in sys.path:
    sys.path.insert(0, str(BASE))

import mfa_service
import security_utils


def _resolve_master_secret(
    db_path: pathlib.Path | None = None,
    key_env: str = "LOOPVEIL_MASTER_KEY",
    backup_path: pathlib.Path | None = None,
    key_file: pathlib.Path | None = None,
) -> bytes:
    env_key = (os.environ.get(key_env) or "").strip()
    if env_key:
        return env_key.encode("utf-8")
    candidates = []
    if key_file is not None:
        candidates.append(key_file)
    if db_path is not None:
        candidates.append(db_path.parent / "master_key")
    if backup_path is not None:
        candidates.append(backup_path.parent / "master_key")
        candidates.append(backup_path.parent.parent / "data" / "master_key")
    candidates.append(BASE / "data" / "master_key")
    for cand in candidates:
        if cand.is_file():
            return mfa_service.load_master_key(cand)
    return mfa_service.load_master_key(db_path or (BASE / "data" / "loopveil.db"))


def _sqlite_integrity_ok(db_file: pathlib.Path) -> str:
    with sqlite3.connect(str(db_file)) as conn:
        row = conn.execute("PRAGMA integrity_check").fetchone()
        result = str(row[0]) if row else "unknown"
        if result.lower() != "ok":
            raise RuntimeError(f"SQLite integrity check failed: {result}")
        return result


def create_backup(db_path: pathlib.Path, dest: pathlib.Path, encrypt: bool = False, key_env: str = "LOOPVEIL_MASTER_KEY") -> pathlib.Path:
    if not db_path.is_file():
        raise FileNotFoundError(f"Database not found: {db_path}")
    if dest.exists():
        raise FileExistsError(f"Destination already exists: {dest}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    security_utils.harden_permissions(dest.parent, is_dir=True)

    if encrypt or dest.suffix == ".enc":
        tmp_plain = dest.with_suffix(dest.suffix + ".tmp.sqlite")
        try:
            with sqlite3.connect(str(db_path)) as src, sqlite3.connect(str(tmp_plain)) as target:
                src.backup(target)
            _sqlite_integrity_ok(tmp_plain)
            import base64
            payload_b64 = base64.b64encode(tmp_plain.read_bytes()).decode("ascii")
            token = security_utils.encrypt_secret(payload_b64, _resolve_master_secret(db_path, key_env), label="loopveil-backup-v1")
            dest.write_text("LVBK1\n" + token + "\n", encoding="utf-8")
            security_utils.harden_permissions(dest, is_dir=False)
        finally:
            if tmp_plain.exists():
                tmp_plain.unlink()
    else:
        with sqlite3.connect(str(db_path)) as src, sqlite3.connect(str(dest)) as target:
            src.backup(target)
        _sqlite_integrity_ok(dest)
        security_utils.harden_permissions(dest, is_dir=False)
    return dest


def restore_backup(
    backup_path: pathlib.Path,
    target_db: pathlib.Path | None = None,
    verify_only: bool = False,
    key_env: str = "LOOPVEIL_MASTER_KEY",
    key_file: pathlib.Path | None = None,
) -> str:
    if not backup_path.is_file():
        raise FileNotFoundError(f"Backup file not found: {backup_path}")
    raw = backup_path.read_bytes()
    if raw.startswith(b"LVBK1\n"):
        import base64
        token = raw[6:].decode("utf-8").strip()
        master_secret = _resolve_master_secret(target_db, key_env, backup_path=backup_path, key_file=key_file)
        payload_b64 = security_utils.decrypt_secret(token, master_secret, label="loopveil-backup-v1")
        sqlite_bytes = base64.b64decode(payload_b64.encode("ascii"))
    elif raw.startswith(b"SQLite format 3\x00"):
        sqlite_bytes = raw
    else:
        raise ValueError("Unsupported or corrupted backup file format")

    tmp_verify = backup_path.with_name(backup_path.name + ".verify.tmp")
    try:
        tmp_verify.write_bytes(sqlite_bytes)
        security_utils.harden_permissions(tmp_verify, is_dir=False)
        integrity = _sqlite_integrity_ok(tmp_verify)
        if verify_only or target_db is None:
            return integrity
        if target_db.exists():
            raise FileExistsError(f"Refusing to overwrite existing destination without explicit removal: {target_db}")
        target_db.parent.mkdir(parents=True, exist_ok=True)
        security_utils.harden_permissions(target_db.parent, is_dir=True)
        with sqlite3.connect(str(tmp_verify)) as src, sqlite3.connect(str(target_db)) as dst:
            src.backup(dst)
        security_utils.harden_permissions(target_db, is_dir=False)
        return _sqlite_integrity_ok(target_db)
    finally:
        if tmp_verify.exists():
            tmp_verify.unlink()


def main():
    parser = argparse.ArgumentParser(description="Loopveil SQLite backup and verified restore")
    parser.add_argument("database", nargs="?", help="Path to source SQLite database")
    parser.add_argument("destination", nargs="?", help="Destination backup path")
    parser.add_argument("--encrypt", action="store_true", help="Encrypt backup with authenticated HMAC-SHA256 CTR + EtM")
    parser.add_argument("--verify", metavar="BACKUP", help="Verify backup integrity (and decrypt if encrypted)")
    parser.add_argument("--restore", metavar="BACKUP", help="Restore verified backup to --to path")
    parser.add_argument("--to", metavar="DEST", help="Restore target SQLite file path (must not already exist)")
    parser.add_argument("--key-env", default="LOOPVEIL_MASTER_KEY", help="Env var holding master encryption secret")
    parser.add_argument("--key-file", help="Optional path to master_key file for decryption/verification")
    args = parser.parse_args()

    kf = pathlib.Path(args.key_file) if args.key_file else None
    if args.verify:
        status = restore_backup(pathlib.Path(args.verify), verify_only=True, key_env=args.key_env, key_file=kf)
        print("Verified:", args.verify, status)
        return
    if args.restore:
        if not args.to:
            raise SystemExit("--to DEST is required with --restore")
        status = restore_backup(pathlib.Path(args.restore), pathlib.Path(args.to), verify_only=False, key_env=args.key_env, key_file=kf)
        print("Restored:", args.to, status)
        return

    db_path = pathlib.Path(args.database) if args.database else BASE / "data" / "loopveil.db"
    if not db_path.is_file():
        raise SystemExit(f"Database not found: {db_path}")
    ext = ".sqlite.enc" if args.encrypt else ".sqlite"
    dest = pathlib.Path(args.destination) if args.destination else BASE / "backups" / ("loopveil-" + datetime.datetime.now().strftime("%Y%m%d-%H%M%S") + ext)
    if dest.exists():
        raise SystemExit(f"Destination already exists: {dest}")
    created = create_backup(db_path, dest, encrypt=args.encrypt, key_env=args.key_env)
    print("Backup:", created)


if __name__ == "__main__":
    main()

