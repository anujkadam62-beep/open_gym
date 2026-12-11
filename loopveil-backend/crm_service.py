"""Loopveil Internal CRM backend service for authorized Loopveil operators only."""
import datetime as dt
import hashlib
import json
import re
import secrets
import time
import uuid

import app_access
import opengym_bridge
import security_utils


CRM_COOKIE = "lv_crm_auth"
CRM_TIMEOUT = 86400 * 7
VALID_PACKS = ("Trial", "App Only", "CRM Only", "App + CRM")
GYM_UPDATE_COLUMNS = frozenset({
    "name", "slug", "accent", "primary_color", "logo", "location", "phone", "email",
    "city", "region", "country", "timezone", "enabled", "provisioning_status",
})


def _uid():
    return uuid.uuid4().hex


def _now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def _digest(s):
    return hashlib.sha256(str(s).encode("utf-8")).hexdigest()


def _one(c, sql, *p):
    r = c.execute(sql, p).fetchone()
    return dict(r) if r is not None else None


def _rows(c, sql, *p):
    return [dict(r) for r in c.execute(sql, p)]


def _today_utc():
    return dt.datetime.now(dt.timezone.utc).date().isoformat()


def _add_days(d, n):
    return (dt.date.fromisoformat(d) + dt.timedelta(days=n)).isoformat()


def create_operator(c, name: str, email: str, pw_hash: str):
    clean_email = (email or "").strip().lower()
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", clean_email):
        raise ValueError("Enter a valid operator email")
    if _one(c, "SELECT id FROM crm_operators WHERE email=?", clean_email):
        raise ValueError("Operator email already exists")
    op_id = _uid()
    c.execute(
        "INSERT INTO crm_operators(id,name,email,pass,active,created) VALUES (?,?,?,?,1,?)",
        (op_id, (name or "Operator").strip()[:120], clean_email, pw_hash, _now()),
    )
    return op_id


def auth_operator(c, handler, require_csrf=False, allow_unmfa=False, mfa_enforced=False, idle_timeout=8 * 3600, require_mfa_verified=True):
    token = handler.cookie(CRM_COOKIE)
    if not token:
        return None
    tok_digest = _digest(token)
    epoch = int(time.time())
    row = _one(
        c,
        """SELECT o.id,o.name,o.email,o.pass,o.active,o.created,o.mfa_enabled,o.mfa_secret_enc,
                  o.mfa_recovery_hashes,o.mfa_last_step,
                  s.last_seen_at AS session_last_seen, s.csrf_secret AS session_csrf,
                  s.mfa_verified AS session_mfa_verified
           FROM crm_sessions s
           JOIN crm_operators o ON o.id=s.operator_id
           WHERE s.token=? AND s.expires>? AND o.active=1""",
        tok_digest,
        epoch,
    )
    if not row:
        return None
    last_seen = int(row.get("session_last_seen") or 0)
    if last_seen and last_seen + idle_timeout <= epoch:
        c.execute("DELETE FROM crm_sessions WHERE token=?", (tok_digest,))
        c.commit()
        return None
    if handler.command not in ("GET", "HEAD", "OPTIONS") and require_csrf:
        if not security_utils.verify_csrf_token(row.get("session_csrf", ""), tok_digest, handler.headers.get("X-CSRF-Token", "")):
            raise PermissionError("Invalid or missing CSRF token")
    if row.get("mfa_enabled") and not row.get("session_mfa_verified") and require_mfa_verified:
        raise PermissionError("MFA verification required")
    if mfa_enforced and not row.get("mfa_enabled") and not allow_unmfa:
        raise PermissionError("MFA enrollment required")
    if epoch - last_seen >= 60 or last_seen == 0:
        c.execute("UPDATE crm_sessions SET last_seen_at=? WHERE token=?", (epoch, tok_digest))
        if not c.in_transaction:
            c.commit()
    handler._last_csrf_token = security_utils.derive_csrf_token(row.get("session_csrf", ""), tok_digest)
    row["mfa_enabled"] = bool(row.get("mfa_enabled"))
    row["mfa_enrollment_required"] = bool(mfa_enforced and not row["mfa_enabled"])
    return row


def create_crm_session(c, handler, operator_id: str, cookie_fn, csrf_cookie_fn=None, reauth=False, mfa_verified=False):
    token = secrets.token_urlsafe(32)
    tok_digest = _digest(token)
    csrf_secret = secrets.token_hex(32)
    csrf_tok = security_utils.derive_csrf_token(csrf_secret, tok_digest)
    epoch = int(time.time())
    c.execute(
        "DELETE FROM crm_sessions WHERE token=? OR (operator_id=? AND expires<=?)",
        (_digest(handler.cookie(CRM_COOKIE)), operator_id, epoch),
    )
    c.execute(
        """INSERT INTO crm_sessions(token,operator_id,expires,public_id,started,client,last_seen_at,csrf_secret,mfa_verified)
           VALUES (?,?,?,?,?,?,?,?,?)""",
        (tok_digest, operator_id, epoch + CRM_TIMEOUT, _uid(), _now(), handler.headers.get("User-Agent", "")[:180], epoch, csrf_secret, 1 if mfa_verified else 0),
    )
    handler._last_csrf_token = csrf_tok
    c1 = cookie_fn(CRM_COOKIE, token, CRM_TIMEOUT)
    if csrf_cookie_fn:
        return (c1, csrf_cookie_fn(csrf_tok, CRM_TIMEOUT))
    return c1


def handle_crm_mfa(c, handler, path: str, d: dict, op: dict, helpers: dict):
    Error = helpers["Error"]
    require = helpers["require"]
    txt = helpers["txt"]
    checkpw = helpers["checkpw"]
    digest = helpers["digest"]
    now = helpers["now"]
    audit = helpers["audit"]
    mfa_service = helpers["mfa_service"]
    account_rate = helpers["account_rate"]
    cookie_value = helpers["cookie_value"]
    csrf_cookie_value = helpers["csrf_cookie_value"]

    if path == "/api/crm/mfa/enroll/start":
        if op.get("mfa_enabled"):
            proof = d.get("current_password")
            require(isinstance(proof, str) and len(proof) <= 200 and checkpw(proof, op["pass"]), "Confirm your password to rotate MFA", 403)
        secret = mfa_service.generate_totp_secret()
        enc = mfa_service.encrypt_totp_secret(c, secret)
        epoch = int(time.time())
        c.execute("DELETE FROM mfa_challenges WHERE kind='crm_enroll' AND purpose=?", (op["id"],))
        enroll_tok = secrets.token_urlsafe(24)
        c.execute(
            "INSERT INTO mfa_challenges(token,kind,actor_id,purpose,attempts,expires,created_at) VALUES (?,?,?,?,?,?,?)",
            (digest(enroll_tok), "crm_enroll", enc, op["id"], 0, epoch + 600, now()),
        )
        uri = mfa_service.otpauth_uri(secret, op["email"], "Loopveil CRM")
        return {"enroll_token": enroll_tok, "secret": secret, "otpauth_uri": uri}, None

    if path == "/api/crm/mfa/enroll/confirm":
        account_rate(handler, "crm-mfa-enroll", op["id"], limit_ip=20, limit_id=10)
        enroll_tok = txt(d, "enroll_token", 120)
        code = txt(d, "code", 20)
        epoch = int(time.time())
        ch = _one(
            c,
            "SELECT * FROM mfa_challenges WHERE token=? AND kind='crm_enroll' AND purpose=? AND expires>? AND attempts<6",
            digest(enroll_tok), op["id"], epoch,
        )
        require(ch, "MFA enrollment expired. Start again.", 400)
        secret = mfa_service.decrypt_totp_secret(c, ch["actor_id"])
        step = mfa_service.verify_totp_code(secret, code, -1)
        if step is None:
            c.execute("UPDATE mfa_challenges SET attempts=attempts+1 WHERE token=?", (ch["token"],))
            c.commit()
            raise Error("Invalid 6-digit authenticator code", 400)
        recovery_plain, recovery_hashes = mfa_service.generate_recovery_codes()
        c.execute(
            "UPDATE crm_operators SET mfa_enabled=1, mfa_secret_enc=?, mfa_recovery_hashes=?, mfa_last_step=?, mfa_enrolled_at=? WHERE id=?",
            (ch["actor_id"], json.dumps(recovery_hashes), step, now(), op["id"]),
        )
        c.execute("DELETE FROM mfa_challenges WHERE token=?", (ch["token"],))
        cookie = create_crm_session(c, handler, op["id"], cookie_value, csrf_cookie_fn=csrf_cookie_value, reauth=True, mfa_verified=True)
        audit(c, {"id": op["id"]}, "crm_mfa_enabled", op["id"])
        return {"ok": True, "mfa_enabled": True, "recovery_codes": recovery_plain, "csrf_token": getattr(handler, "_last_csrf_token", "")}, cookie

    if path == "/api/crm/mfa/disable":
        require(not helpers.get("mfa_enforced"), "Multi-factor authentication is mandatory and cannot be disabled", 403)
        require(op.get("mfa_enabled"), "MFA is not enabled", 400)
        account_rate(handler, "crm-mfa-disable", op["id"], limit_ip=15, limit_id=6)
        proof = d.get("current_password")
        require(isinstance(proof, str) and len(proof) <= 200 and checkpw(proof, op["pass"]), "Current password required", 403)
        if d.get("recovery_code"):
            ok, _ = mfa_service.consume_recovery_code(op.get("mfa_recovery_hashes", "[]"), txt(d, "recovery_code", 40))
            require(ok, "Invalid recovery code", 403)
        else:
            secret = mfa_service.decrypt_totp_secret(c, op["mfa_secret_enc"])
            step = mfa_service.verify_totp_code(secret, txt(d, "code", 20), op.get("mfa_last_step", -1))
            require(step is not None, "Valid authenticator code required", 403)
        c.execute(
            "UPDATE crm_operators SET mfa_enabled=0, mfa_secret_enc='', mfa_recovery_hashes='[]', mfa_last_step=-1, mfa_enrolled_at=NULL WHERE id=?",
            (op["id"],),
        )
        cookie = create_crm_session(c, handler, op["id"], cookie_value, csrf_cookie_fn=csrf_cookie_value, reauth=True, mfa_verified=False)
        audit(c, {"id": op["id"]}, "crm_mfa_disabled", op["id"])
        return {"ok": True, "mfa_enabled": False, "csrf_token": getattr(handler, "_last_csrf_token", "")}, cookie

    if path == "/api/crm/mfa/step-up":
        require(op.get("mfa_enabled"), "MFA is not enabled", 400)
        account_rate(handler, "crm-mfa-stepup", op["id"], limit_ip=20, limit_id=8)
        secret = mfa_service.decrypt_totp_secret(c, op["mfa_secret_enc"])
        step = mfa_service.verify_totp_code(secret, txt(d, "code", 20), op.get("mfa_last_step", -1))
        require(step is not None, "Invalid authenticator code", 403)
        c.execute("UPDATE crm_operators SET mfa_last_step=? WHERE id=?", (step, op["id"]))
        c.execute("UPDATE crm_sessions SET mfa_verified=1, last_seen_at=? WHERE token=?", (int(time.time()), digest(handler.cookie(CRM_COOKIE))))
        audit(c, {"id": op["id"]}, "crm_mfa_step_up", op["id"])
        return {"ok": True, "reauthenticated": True}, None

    raise Error("Not found", 404)


def package_catalog(c):
    items = _rows(c, "SELECT * FROM crm_package_settings ORDER BY CASE pack WHEN 'App Only' THEN 1 WHEN 'CRM Only' THEN 2 WHEN 'App + CRM' THEN 3 ELSE 4 END")
    if not items:
        return [
            {"pack": "App Only", "setup_fee": 900000, "monthly_fee": 125000, "trial_days": 14},
            {"pack": "CRM Only", "setup_fee": 1000000, "monthly_fee": 150000, "trial_days": 14},
            {"pack": "App + CRM", "setup_fee": 1500000, "monthly_fee": 200000, "trial_days": 14},
            {"pack": "Trial", "setup_fee": 0, "monthly_fee": 0, "trial_days": 14},
        ]
    return items


def gym_software_balance(c, gym_id: str):
    charges = _one(
        c,
        """SELECT COALESCE(SUM(amount), 0) AS n FROM subscription_charges
        WHERE gym_id=? AND COALESCE(status, 'posted')='posted' AND kind <> 'credit'""",
        gym_id,
    )["n"]
    credits = _one(
        c,
        """SELECT COALESCE(SUM(amount), 0) AS n FROM subscription_charges
        WHERE gym_id=? AND COALESCE(status, 'posted')='posted' AND kind='credit'""",
        gym_id,
    )["n"]
    payments = _one(
        c,
        """SELECT COALESCE(SUM(amount), 0) AS n FROM subscription_payments
        WHERE gym_id=? AND COALESCE(status, 'posted')='posted' AND kind <> 'refund'""",
        gym_id,
    )["n"]
    refunds = _one(
        c,
        """SELECT COALESCE(SUM(amount), 0) AS n FROM subscription_payments
        WHERE gym_id=? AND COALESCE(status, 'posted')='posted' AND kind='refund'""",
        gym_id,
    )["n"]
    setup_paid = _one(
        c,
        """SELECT COALESCE(SUM(amount), 0) AS n FROM subscription_payments
        WHERE gym_id=? AND COALESCE(status, 'posted')='posted' AND kind='setup'""",
        gym_id,
    )["n"]
    net_charged = max(0, charges - credits)
    net_paid = max(0, payments - refunds)
    return {
        "total_charged": net_charged,
        "gross_charged": charges,
        "total_credits": credits,
        "total_paid": net_paid,
        "gross_paid": payments,
        "total_refunded": refunds,
        "setup_paid": setup_paid,
        "outstanding": max(0, net_charged - net_paid),
        "advance_credit": max(0, net_paid - net_charged),
    }


def subscription_state(gym, today_iso: str):
    pack = gym["pack"]
    if not gym["enabled"]:
        return "Suspended"
    if pack == "Trial":
        if gym.get("trial_end") and gym["trial_end"] >= today_iso:
            return "Active trial"
        return "Expired"
    if gym.get("sub_start") and gym.get("sub_end"):
        if gym["sub_start"] > today_iso:
            return "Scheduled"
        if gym["sub_end"] >= today_iso:
            return "Active paid"
    return "Expired"


def crm_overview(c):
    today_iso = _today_utc()
    soon_iso = _add_days(today_iso, 14)
    gyms = _rows(c, "SELECT * FROM gyms ORDER BY created DESC")
    active_trials = 0
    active_paid = 0
    upcoming_renewals = 0
    expired_subs = 0
    mrr_paise = 0

    for g in gyms:
        st = subscription_state(g, today_iso)
        if st == "Active trial":
            active_trials += 1
            if g.get("trial_end") and g["trial_end"] <= soon_iso:
                upcoming_renewals += 1
        elif st == "Active paid":
            active_paid += 1
            mrr_paise += int(g.get("monthly_fee") or 0)
            if g.get("sub_end") and g["sub_end"] <= soon_iso:
                upcoming_renewals += 1
        elif st == "Expired":
            expired_subs += 1

    setup_fees_paise = _one(
        c, "SELECT COALESCE(SUM(amount), 0) AS n FROM subscription_payments WHERE COALESCE(status, 'posted')='posted' AND kind='setup'"
    )["n"]
    total_charged = 0
    total_paid = 0
    outstanding_paise = 0
    advance_credit_paise = 0
    for g in gyms:
        bal = gym_software_balance(c, g["id"])
        total_charged += bal["total_charged"]
        total_paid += bal["total_paid"]
        outstanding_paise += bal["outstanding"]
        advance_credit_paise += bal["advance_credit"]
    pending_approvals = _one(c, "SELECT COUNT(*) AS n FROM pending_accounts WHERE stage='approval'")["n"]

    return {
        "total_gyms": len(gyms),
        "active_trials": active_trials,
        "active_paid": active_paid,
        "upcoming_renewals": upcoming_renewals,
        "expired_subscriptions": expired_subs,
        "mrr_paise": mrr_paise,
        "setup_fees_paise": setup_fees_paise,
        "total_collected_paise": total_paid,
        "outstanding_paise": outstanding_paise,
        "advance_credit_paise": advance_credit_paise,
        "pending_approvals": pending_approvals,
    }


def crm_gym_summary(c, g):
    today_iso = _today_utc()
    mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", g["id"])
    owner = _one(c, "SELECT id,name,email,active FROM users WHERE gym_id=? AND role='owner' LIMIT 1", g["id"])
    member_count = _one(c, "SELECT COUNT(*) AS n FROM members WHERE gym_id=? AND archived=0", g["id"])["n"]
    app_linked = _one(c, "SELECT COUNT(*) AS n FROM app_account_links WHERE gym_id=? AND active=1 AND status='enabled'", g["id"])["n"]
    fin = gym_software_balance(c, g["id"])
    st = subscription_state(g, today_iso)
    return {
        **g,
        "subscription_state": st,
        "app_entitled": bool(g.get("enabled") and st in ("Active trial", "Active paid") and g.get("pack") in ("Trial", "App Only", "App + CRM")),
        "crm_entitled": bool(g.get("enabled") and st in ("Active trial", "Active paid") and g.get("pack") in ("Trial", "CRM Only", "App + CRM")),
        "workspace_id": mapping["workspace_id"] if mapping else "",
        "opengym_gym_id": mapping.get("opengym_gym_id", "") if mapping else "",
        "entry_url": opengym_bridge.gym_entry_url(g.get("slug") or ""),
        "owner": owner,
        "member_count": member_count,
        "app_linked_count": app_linked,
        "finance": fin,
    }


def crm_gym_detail(c, gym_id: str):
    g = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
    if not g:
        return None
    summary = crm_gym_summary(c, g)
    summary["subscriptions"] = _rows(c, "SELECT * FROM subscriptions WHERE gym_id=? ORDER BY created DESC, rowid DESC", gym_id)
    summary["charges"] = _rows(c, "SELECT * FROM subscription_charges WHERE gym_id=? ORDER BY day DESC, created DESC", gym_id)
    summary["payments"] = _rows(c, "SELECT * FROM subscription_payments WHERE gym_id=? ORDER BY day DESC, created DESC", gym_id)
    summary["provisioning_ops"] = _rows(c, "SELECT * FROM gym_provisioning_ops WHERE gym_id=? ORDER BY updated_at DESC LIMIT 10", gym_id)
    summary["support_tickets"] = _rows(c, "SELECT * FROM support WHERE gym_id=? ORDER BY created DESC", gym_id)
    summary["staff"] = _rows(c, "SELECT id,name,email,role,active,created FROM users WHERE gym_id=? ORDER BY role,name", gym_id)
    return summary


def crm_pending_owners(c):
    rows = _rows(c, "SELECT id,email,name,workspace,google_subject,created FROM pending_accounts WHERE stage='approval' ORDER BY created")
    out = []
    for r in rows:
        details = json.loads(r["workspace"] or "{}")
        out.append({"id": r["id"], "email": r["email"], "owner_name": r["name"], "created": r["created"], "details": details})
    return out


def public_operator(op):
    if not op:
        return None
    return {
        k: op.get(k)
        for k in ("id", "name", "email", "active", "created", "mfa_enabled", "mfa_enrollment_required")
    }


def handle_crm_get(c, path: str, params: dict, operator):
    if path == "/api/crm/me":
        return {"operator": public_operator(operator)}
    if path == "/api/crm/overview":
        if operator.get("mfa_enrollment_required"):
            return {
                "operator": public_operator(operator),
                "overview": {
                    "total_gyms": 0, "active_paid": 0, "active_trials": 0,
                    "mrr_paise": 0, "setup_fees_paise": 0, "outstanding_paise": 0,
                },
                "packages": [],
                "pending_owners": [],
                "gyms": [],
                "mfa_enrollment_required": True,
            }
        return {
            "operator": public_operator(operator),
            "overview": crm_overview(c),
            "packages": package_catalog(c),
            "pending_owners": crm_pending_owners(c),
            "gyms": [crm_gym_summary(c, g) for g in _rows(c, "SELECT * FROM gyms ORDER BY created DESC")],
        }
    if path == "/api/crm/gyms":
        return {"gyms": [crm_gym_summary(c, g) for g in _rows(c, "SELECT * FROM gyms ORDER BY created DESC")]}
    if path.startswith("/api/crm/gyms/"):
        gym_id = path.rsplit("/", 1)[1]
        detail = crm_gym_detail(c, gym_id)
        if not detail:
            return None
        return detail
    if path == "/api/crm/packages":
        return {"packages": package_catalog(c)}
    return None


def handle_crm_post(c, path: str, d: dict, operator, helpers):
    """Handle CRM mutations. helpers = dict(txt, email_address, new_password, password_fn, date_fn, amount_fn, integer_fn, image_fn, audit_fn, provision_owner_fn, zone_fn)."""
    Error = helpers["Error"]
    require = helpers["require"]
    txt = helpers["txt"]
    email_address = helpers["email_address"]
    amount = helpers["amount"]
    integer = helpers["integer"]
    date = helpers["date"]

    if path == "/api/crm/packages":
        pack = txt(d, "pack", 40)
        require(pack in VALID_PACKS, "Invalid package name", 400)
        setup_fee = amount(d, "setup_fee", True)
        monthly_fee = amount(d, "monthly_fee", True)
        trial_days = integer(d, "trial_days", 1, 90)
        c.execute(
            """INSERT INTO crm_package_settings(pack,setup_fee,monthly_fee,trial_days,updated_at)
            VALUES (?,?,?,?,?) ON CONFLICT(pack) DO UPDATE SET
            setup_fee=excluded.setup_fee, monthly_fee=excluded.monthly_fee,
            trial_days=excluded.trial_days, updated_at=excluded.updated_at""",
            (pack, setup_fee, monthly_fee, trial_days, _now()),
        )
        helpers["audit"](c, operator, "crm_package_updated", pack, None)
        return {"packages": package_catalog(c)}

    if path == "/api/crm/gyms/create":
        name = txt(d, "name", 120)
        owner_name = txt(d, "owner_name", 120)
        owner_email = email_address(d.get("owner_email"))
        pw = d.get("owner_password") or ""
        require(isinstance(pw, str) and 10 <= len(pw) <= 200 and pw.strip(), "Owner password must be between 10 and 200 characters", 400)
        require(not security_utils.is_common_password(pw), "Choose a less common owner password", 400)
        require(not _one(c, "SELECT id FROM users WHERE email=?", owner_email), "Owner email already registered", 409)
        pack = txt(d, "pack", 40)
        require(pack in VALID_PACKS, "Invalid package", 400)

        slug_in = txt(d, "slug", 40, False) or name
        slug = app_access.unique_slug(c, slug_in)
        accent = txt(d, "accent", 20, False) or "#0762DA"
        require(re.fullmatch(r"#[0-9a-fA-F]{6}", accent), "Invalid accent colour", 400)
        tz = txt(d, "timezone", 100, False) or "Asia/Kolkata"
        helpers["zone"](tz)

        pkg_row = _one(c, "SELECT * FROM crm_package_settings WHERE pack=?", pack) or {"setup_fee": 0, "monthly_fee": 0, "trial_days": 14}
        setup_fee = amount(d, "setup_fee", True) if d.get("setup_fee") not in (None, "") else pkg_row["setup_fee"]
        monthly_fee = amount(d, "monthly_fee", True) if d.get("monthly_fee") not in (None, "") else pkg_row["monthly_fee"]
        today_iso = _today_utc()
        trial_days = integer(d, "trial_days", 1, 90) if d.get("trial_days") not in (None, "") else int(pkg_row.get("trial_days") or 14)

        gym_id = _uid()
        trial_end = _add_days(today_iso, trial_days - 1) if pack == "Trial" else None
        sub_start = date(d, "sub_start", today_iso) if pack != "Trial" else None
        sub_end = date(d, "sub_end", _add_days(sub_start, 29)) if pack != "Trial" else None
        require(not sub_start or not sub_end or sub_start <= sub_end, "Subscription start must precede end", 400)

        c.execute(
            """INSERT INTO gyms(id,name,slug,owner_name,phone,email,location,accent,primary_color,logo,pack,
            trial_end,sub_start,sub_end,enabled,created,setup_fee,monthly_fee,timezone,city,region,country,provisioning_status)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?,?,?,?,?,?,?)""",
            (
                gym_id, name, slug, owner_name, txt(d, "phone", 40, False), owner_email,
                txt(d, "location", 200, False), accent, accent, helpers["image"](d, "logo"),
                pack, trial_end, sub_start, sub_end, _now(), setup_fee, monthly_fee, tz,
                txt(d, "city", 100, False), txt(d, "region", 100, False), txt(d, "country", 100, False),
                "Pending",
            ),
        )
        app_access.ensure_default_policy(c, gym_id, new_gym=True)
        owner_id = _uid()
        c.execute(
            "INSERT INTO users(id,gym_id,role,name,email,pass,active,created,email_verified_at) VALUES (?,?,?,?,?,?,1,?,?)",
            (owner_id, gym_id, "owner", owner_name, owner_email, helpers["password"](pw), _now(), _now()),
        )

        if pack != "Trial":
            sub_id = _uid()
            c.execute(
                "INSERT INTO subscriptions(id,gym_id,pack,start,end,fee,created,status,actor,notes,custom_pricing) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                (sub_id, gym_id, pack, sub_start, sub_end, monthly_fee, _now(), "active", operator["id"], "Initial subscription", 1 if d.get("custom_pricing") else 0),
            )
            if setup_fee > 0:
                c.execute(
                    """INSERT INTO subscription_charges(id,gym_id,subscription_id,kind,amount,day,description,created,actor,period_start,period_end,idempotency_key,status)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'posted')""",
                    (_uid(), gym_id, sub_id, "setup", setup_fee, today_iso, f"{pack} setup fee", _now(), operator["id"], sub_start, sub_end, f"setup:{gym_id}:{pack}"),
                )
            if monthly_fee > 0:
                c.execute(
                    """INSERT INTO subscription_charges(id,gym_id,subscription_id,kind,amount,day,description,created,actor,period_start,period_end,idempotency_key,status)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'posted')""",
                    (_uid(), gym_id, sub_id, "recurring", monthly_fee, sub_start, f"{pack} subscription ({sub_start} to {sub_end})", _now(), operator["id"], sub_start, sub_end, f"recurring:{sub_start}:{sub_end}"),
                )

        prov = app_access.provision_gym_workspace(c, gym_id, actor=operator["id"], workspace_id=txt(d, "workspace_id", 100, False) or None)
        helpers["audit"](c, operator, "crm_gym_created", gym_id, gym_id)
        return {"gym": crm_gym_detail(c, gym_id), "provisioning": prov}

    if path == "/api/crm/pending/approve":
        pending_id = txt(d, "id", 100)
        pending = _one(c, "SELECT * FROM pending_accounts WHERE id=? AND stage='approval'", pending_id)
        require(pending, "Pending registration not found", 404)
        details = json.loads(pending["workspace"] or "{}")
        owner_id = helpers["provision_owner"](c, pending, details)
        user_row = _one(c, "SELECT gym_id FROM users WHERE id=?", owner_id)
        prov = app_access.provision_gym_workspace(c, user_row["gym_id"], actor=operator["id"])
        helpers["audit"](c, operator, "crm_owner_approved", user_row["gym_id"], user_row["gym_id"])
        return {"gym": crm_gym_detail(c, user_row["gym_id"]), "provisioning": prov}

    if path == "/api/crm/gyms/provision":
        gym_id = txt(d, "gym_id", 100)
        require(_one(c, "SELECT id FROM gyms WHERE id=?", gym_id), "Gym not found", 404)
        prov = app_access.provision_gym_workspace(c, gym_id, actor=operator["id"], workspace_id=txt(d, "workspace_id", 100, False) or None)
        helpers["audit"](c, operator, "crm_gym_provisioned", gym_id, gym_id)
        return {"provisioning": prov, "gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/update":
        gym_id = txt(d, "gym_id", 100)
        gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
        require(gym, "Gym not found", 404)
        updates = {}
        if "name" in d and d["name"]:
            updates["name"] = txt(d, "name", 120)
        if "slug" in d and d["slug"]:
            updates["slug"] = app_access.unique_slug(c, txt(d, "slug", 40), exclude_gym_id=gym_id)
        if "accent" in d and d["accent"]:
            accent = txt(d, "accent", 20)
            require(re.fullmatch(r"#[0-9a-fA-F]{6}", accent), "Invalid colour", 400)
            updates["accent"] = accent
            updates["primary_color"] = accent
        if "logo" in d:
            updates["logo"] = helpers["image"](d, "logo")
        for f in ("location", "phone", "email", "city", "region", "country"):
            if f in d:
                updates[f] = txt(d, f, 200, False)
        if "timezone" in d and d["timezone"]:
            tz = txt(d, "timezone", 100)
            helpers["zone"](tz)
            updates["timezone"] = tz
        if "enabled" in d:
            en = 1 if d["enabled"] else 0
            updates["enabled"] = en
            updates["provisioning_status"] = "Active" if en else "Suspended"
        if updates:
            require(all(k in GYM_UPDATE_COLUMNS for k in updates), "Invalid field update", 400)
            c.execute("UPDATE gyms SET " + ",".join(f"{k}=?" for k in updates) + " WHERE id=?", (*updates.values(), gym_id))
        app_access.provision_gym_workspace(c, gym_id, actor=operator["id"])
        if "access" in helpers:
            updated_gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
            local_day = app_access.gym_local_today(updated_gym, helpers.get("zone"))
            app_access.recalculate_gym_members(c, gym_id, helpers["access"], local_day, actor=operator["id"], trigger_event="crm_gym_updated")
        helpers["audit"](c, operator, "crm_gym_updated", gym_id, gym_id)
        return {"gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/subscription":
        gym_id = txt(d, "gym_id", 100)
        gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
        require(gym, "Gym not found", 404)
        pack = txt(d, "pack", 40)
        require(pack in VALID_PACKS, "Invalid package", 400)
        today_iso = _today_utc()
        pkg_row = _one(c, "SELECT * FROM crm_package_settings WHERE pack=?", pack) or {"setup_fee": 0, "monthly_fee": 0, "trial_days": 14}
        custom_pricing = bool(d.get("custom_pricing"))
        pack_changed = pack != gym["pack"]

        if pack_changed and not custom_pricing:
            # Package switches without explicit custom pricing always load authoritative catalog pricing.
            setup_fee = int(pkg_row["setup_fee"] or 0)
            monthly_fee = int(pkg_row["monthly_fee"] or 0)
        else:
            setup_fee = amount(d, "setup_fee", True) if d.get("setup_fee") not in (None, "") else int(pkg_row["setup_fee"] or 0)
            monthly_fee = amount(d, "monthly_fee", True) if d.get("monthly_fee") not in (None, "") else int(pkg_row["monthly_fee"] or 0)

        notes = txt(d, "notes", 300, False)

        if pack == "Trial":
            trial_end = date(d, "trial_end", _add_days(today_iso, int(pkg_row.get("trial_days") or 14) - 1))
            if not pack_changed and trial_end == (gym.get("trial_end") or "") and not notes:
                return {"gym": crm_gym_detail(c, gym_id), "no_change": True}
            c.execute(
                "UPDATE gyms SET pack='Trial', trial_end=?, setup_fee=0, monthly_fee=0, custom_pricing=0 WHERE id=?",
                (trial_end, gym_id),
            )
            c.execute(
                "INSERT INTO subscriptions(id,gym_id,pack,start,end,fee,created,status,actor,notes,custom_pricing) VALUES (?,?,?,?,?,?,?,?,?,?,0)",
                (_uid(), gym_id, "Trial", today_iso, trial_end, 0, _now(), "active", operator["id"], notes or "Trial updated"),
            )
        else:
            sub_start = date(d, "sub_start", gym.get("sub_start") or today_iso)
            sub_end = date(d, "sub_end", gym.get("sub_end") if (not pack_changed and gym.get("sub_end")) else _add_days(sub_start, 29))
            require(sub_start <= sub_end, "Start date must precede end date", 400)
            same_dates = (sub_start == (gym.get("sub_start") or "")) and (sub_end == (gym.get("sub_end") or ""))
            same_fees = (setup_fee == int(gym.get("setup_fee") or 0)) and (monthly_fee == int(gym.get("monthly_fee") or 0))
            if not pack_changed and same_dates and same_fees and custom_pricing == bool(gym.get("custom_pricing")) and not notes:
                return {"gym": crm_gym_detail(c, gym_id), "no_change": True}

            c.execute(
                "UPDATE gyms SET pack=?, sub_start=?, sub_end=?, setup_fee=?, monthly_fee=?, custom_pricing=? WHERE id=?",
                (pack, sub_start, sub_end, setup_fee, monthly_fee, 1 if custom_pricing else 0, gym_id),
            )
            sub_id = _uid()
            if pack_changed or not same_dates or not same_fees:
                c.execute(
                    "INSERT INTO subscriptions(id,gym_id,pack,start,end,fee,created,status,actor,notes,custom_pricing) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
                    (sub_id, gym_id, pack, sub_start, sub_end, monthly_fee, _now(), "active", operator["id"], notes or (f"Changed package to {pack}" if pack_changed else f"Activated {pack}"), 1 if custom_pricing else 0),
                )

            if d.get("charge_setup") is True and setup_fee > 0:
                setup_idem = f"setup:{gym_id}:{pack}"
                if not _one(c, "SELECT id FROM subscription_charges WHERE gym_id=? AND idempotency_key=? AND COALESCE(status,'posted')='posted'", gym_id, setup_idem):
                    c.execute(
                        """INSERT INTO subscription_charges(id,gym_id,subscription_id,kind,amount,day,description,created,actor,period_start,period_end,idempotency_key,status)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'posted')""",
                        (_uid(), gym_id, sub_id, "setup", setup_fee, today_iso, f"{pack} setup fee", _now(), operator["id"], sub_start, sub_end, setup_idem),
                    )

            # Determine whether this billing period already has posted recurring/upgrade charges.
            period_charges = _rows(
                c,
                """SELECT * FROM subscription_charges
                WHERE gym_id=? AND COALESCE(status,'posted')='posted'
                AND kind IN ('recurring', 'upgrade_diff')
                AND ((period_start=? AND period_end=?) OR (period_start='' AND day=?))""",
                gym_id,
                sub_start,
                sub_end,
                sub_start,
            )
            already_billed = sum(int(r["amount"] or 0) for r in period_charges)

            if period_charges:
                # Period already billed: only charge an upgrade difference if package changed and confirmed.
                if pack_changed and d.get("charge_upgrade_diff", True):
                    upgrade_delta = max(0, monthly_fee - already_billed)
                    if upgrade_delta > 0:
                        up_idem = f"upgrade:{gym['pack']}:{pack}:{sub_start}:{sub_end}"
                        if not _one(c, "SELECT id FROM subscription_charges WHERE gym_id=? AND idempotency_key=? AND COALESCE(status,'posted')='posted'", gym_id, up_idem):
                            c.execute(
                                """INSERT INTO subscription_charges(id,gym_id,subscription_id,kind,amount,day,description,created,actor,period_start,period_end,idempotency_key,status)
                                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'posted')""",
                                (_uid(), gym_id, sub_id, "upgrade_diff", upgrade_delta, today_iso, f"Upgrade {gym['pack']} to {pack} ({sub_start} to {sub_end})", _now(), operator["id"], sub_start, sub_end, up_idem),
                            )
            elif d.get("charge_recurring", True) and monthly_fee > 0:
                rec_idem = f"recurring:{sub_start}:{sub_end}"
                if not _one(c, "SELECT id FROM subscription_charges WHERE gym_id=? AND idempotency_key=? AND COALESCE(status,'posted')='posted'", gym_id, rec_idem):
                    c.execute(
                        """INSERT INTO subscription_charges(id,gym_id,subscription_id,kind,amount,day,description,created,actor,period_start,period_end,idempotency_key,status)
                        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'posted')""",
                        (_uid(), gym_id, sub_id, "recurring", monthly_fee, sub_start, f"{pack} subscription ({sub_start} to {sub_end})", _now(), operator["id"], sub_start, sub_end, rec_idem),
                    )
        app_access.provision_gym_workspace(c, gym_id, actor=operator["id"])
        if "access" in helpers:
            updated_gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
            local_day = app_access.gym_local_today(updated_gym, helpers.get("zone"))
            app_access.recalculate_gym_members(c, gym_id, helpers["access"], local_day, actor=operator["id"], trigger_event="crm_subscription_updated")
        helpers["audit"](c, operator, "crm_subscription_updated", f"{gym_id}:{pack}", gym_id)
        return {"gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/charge":
        gym_id = txt(d, "gym_id", 100)
        require(_one(c, "SELECT id FROM gyms WHERE id=?", gym_id), "Gym not found", 404)
        kind = txt(d, "kind", 30)
        require(kind in ("setup", "recurring", "addon", "upgrade_diff", "adjustment", "credit"), "Invalid charge kind", 400)
        amt = amount(d, "amount")
        day = date(d, "day", _today_utc())
        desc = txt(d, "description", 200)
        idem = txt(d, "idempotency_key", 120, False)
        if idem:
            existing = _one(c, "SELECT id FROM subscription_charges WHERE gym_id=? AND idempotency_key=? AND COALESCE(status, 'posted')='posted'", gym_id, idem)
            if existing:
                return {"gym": crm_gym_detail(c, gym_id), "duplicate": True, "idempotent_replay": True}
        c.execute(
            """INSERT INTO subscription_charges(id,gym_id,kind,amount,day,description,created,actor,idempotency_key,status)
            VALUES (?,?,?,?,?,?,?,?,?,'posted')""",
            (_uid(), gym_id, kind, amt, day, desc, _now(), operator["id"], idem),
        )
        helpers["audit"](c, operator, "crm_charge_recorded", gym_id, gym_id)
        return {"gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/charge-void":
        gym_id = txt(d, "gym_id", 100)
        charge_id = txt(d, "charge_id", 100)
        reason = txt(d, "reason", 300)
        row = _one(c, "SELECT * FROM subscription_charges WHERE id=? AND gym_id=?", charge_id, gym_id)
        require(row, "Charge not found", 404)
        require(row.get("status", "posted") == "posted", "Charge is already voided", 409)
        ts = _now()
        c.execute(
            "UPDATE subscription_charges SET status='voided', voided_at=?, voided_by=?, void_reason=? WHERE id=? AND gym_id=?",
            (ts, operator["id"], reason, charge_id, gym_id),
        )
        helpers["audit"](c, operator, "crm_charge_voided", charge_id, gym_id)
        return {"gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/payment":
        gym_id = txt(d, "gym_id", 100)
        require(_one(c, "SELECT id FROM gyms WHERE id=?", gym_id), "Gym not found", 404)
        kind = txt(d, "kind", 30)
        require(kind in ("setup", "recurring", "addon", "refund"), "Invalid payment kind", 400)
        amt = amount(d, "amount")
        day = date(d, "day", _today_utc())
        method = txt(d, "method", 40)
        require(method in ("UPI", "Bank", "Card", "Cash"), "Invalid payment method", 400)
        note = txt(d, "note", 300, False)
        idem = txt(d, "idempotency_key", 120, False)
        if idem:
            existing = _one(c, "SELECT id FROM subscription_payments WHERE gym_id=? AND idempotency_key=?", gym_id, idem)
            if existing:
                return {"gym": crm_gym_detail(c, gym_id), "duplicate": True, "idempotent_replay": True}
        if kind == "refund":
            bal = gym_software_balance(c, gym_id)
            require(amt <= bal["total_paid"], "Refund exceeds net collected payments", 409)
        c.execute(
            """INSERT INTO subscription_payments(id,gym_id,kind,amount,day,method,note,created,actor,idempotency_key,status)
            VALUES (?,?,?,?,?,?,?,?,?,?,'posted')""",
            (_uid(), gym_id, kind, amt, day, method, note, _now(), operator["id"], idem),
        )
        helpers["audit"](c, operator, "crm_refund_recorded" if kind == "refund" else "crm_payment_recorded", gym_id, gym_id)
        return {"gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/payment-action":
        gym_id = txt(d, "gym_id", 100)
        payment_id = txt(d, "payment_id", 100)
        action = txt(d, "action", 30)
        reason = txt(d, "reason", 300)
        idem = txt(d, "idempotency_key", 120, False)
        require(action in ("reverse", "refund"), "Invalid payment action", 400)
        if idem:
            req_key = f"crm_pa:{gym_id}:{idem}"
            old_req = _one(c, "SELECT action FROM requests WHERE user_id=? AND req=?", operator["id"], req_key)
            if old_req:
                require(old_req["action"] == f"{payment_id}:{action}", "Idempotency key reused for a different payment action", 409)
                return {"gym": crm_gym_detail(c, gym_id), "duplicate": True, "idempotent_replay": True}
        row = _one(c, "SELECT * FROM subscription_payments WHERE id=? AND gym_id=?", payment_id, gym_id)
        require(row, "Payment not found", 404)
        require(row.get("status", "posted") == "posted" and row.get("kind") != "refund", "Payment cannot be modified", 409)
        ts = _now()
        if action == "reverse":
            c.execute(
                "UPDATE subscription_payments SET status='reversed', reversed_at=?, reversed_by=?, reversal_reason=? WHERE id=? AND gym_id=?",
                (ts, operator["id"], reason, payment_id, gym_id),
            )
            helpers["audit"](c, operator, "crm_payment_reversed", payment_id, gym_id)
        else:
            ref_amt = amount(d, "amount") if d.get("amount") not in (None, "") else int(row["amount"] or 0)
            bal = gym_software_balance(c, gym_id)
            require(ref_amt <= bal["total_paid"], "Refund exceeds net collected payments", 409)
            c.execute(
                """INSERT INTO subscription_payments(id,gym_id,kind,amount,day,method,note,created,actor,status)
                VALUES (?,?,?,?,?,?,?,?,?,'posted')""",
                (_uid(), gym_id, "refund", ref_amt, _today_utc(), row["method"], f"Refund for payment {payment_id[:8]}: {reason}", ts, operator["id"]),
            )
            helpers["audit"](c, operator, "crm_payment_refunded", payment_id, gym_id)
        if idem:
            c.execute(
                "INSERT INTO requests(user_id, req, action, result) VALUES (?,?,?,?)",
                (operator["id"], f"crm_pa:{gym_id}:{idem}", f"{payment_id}:{action}", "{}"),
            )
        return {"gym": crm_gym_detail(c, gym_id)}

    if path == "/api/crm/gyms/support":
        gym_id = txt(d, "gym_id", 100)
        require(_one(c, "SELECT id FROM gyms WHERE id=?", gym_id), "Gym not found", 404)
        subj = txt(d, "subject", 160)
        note = txt(d, "note", 1000)
        st = txt(d, "status", 30, False) or "open"
        require(st in ("open", "in_progress", "resolved"), "Invalid support status", 400)
        c.execute(
            "INSERT INTO support(id,gym_id,subject,note,status,created) VALUES (?,?,?,?,?,?)",
            (_uid(), gym_id, subj, note, st, _now()),
        )
        helpers["audit"](c, operator, "crm_support_note", gym_id, gym_id)
        return {"gym": crm_gym_detail(c, gym_id)}

    raise Error("Not found", 404)
