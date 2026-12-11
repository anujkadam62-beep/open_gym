"""Multi-tenant gym provisioning, central member access engine, leaderboard, and notifications."""
import datetime as dt
import hashlib
import hmac
import json
import re
import secrets
import time
import uuid

import opengym_bridge


ACCESS_STATES = (
    "not_invited",
    "invitation_pending",
    "pending_approval",
    "enabled",
    "suspended",
    "revoked",
    "rejected",
)

LOGICAL_ACCESS_STATES = (
    "NOT_INVITED",
    "INVITED",
    "PENDING_APPROVAL",
    "ACTIVE",
    "GRACE_PERIOD",
    "SUSPENDED_PAYMENT",
    "SUSPENDED_MEMBERSHIP",
    "SUSPENDED_MANUAL",
    "REVOKED_MANUAL",
    "REVOKED_CANCELLED",
    "REVOKED_ARCHIVED",
    "GYM_SUBSCRIPTION_INACTIVE",
    "PACKAGE_NOT_ENTITLED",
    "REJECTED",
)

EXPIRY_POLICIES = ("keep_enabled", "restrict_features", "suspend_access", "grace_period")
PROVISIONING_STATES = ("Pending", "Provisioning", "Active", "Failed", "Suspended")

DEFAULT_NOTIFICATION_PREFS = {
    "access_changes": True,
    "expiry_warnings": True,
    "payment_reminders": True,
    "grace_period_alerts": True,
    "request_updates": True,
}

NOTIFICATION_CATEGORY = {
    "access_granted": "access_changes",
    "access_suspended": "access_changes",
    "access_revoked": "access_changes",
    "access_restored": "access_changes",
    "access_approved": "request_updates",
    "access_rejected": "request_updates",
    "membership_expiring_soon": "expiry_warnings",
    "membership_expired": "expiry_warnings",
    "payment_due_soon": "payment_reminders",
    "payment_overdue": "payment_reminders",
    "grace_period_started": "grace_period_alerts",
}

DEFAULT_NEW_GYM_POLICY = {
    "plan_id": None,
    "desk_override": 0,
    "reminders": 1,
    "reminder_days": [7, 3, 0],
    "allow_desk_invite": 1,
    "allow_desk_access_control": 0,
    "require_owner_approval_on_invite": 0,
    "auto_grant_eligible": 1,
    "auto_restrict_expired": 1,
    "auto_restrict_overdue": 0,
    "expiry_access_policy": "grace_period",
    "expiry_grace_days": 3,
    "payment_grace_days": 3,
    "allow_partial_payment": 1,
    "auto_restore_on_renewal": 1,
    "auto_restore_on_payment": 1,
    "offline_access_enabled": 1,
    "invite_expiry_days": 7,
    "offline_grant_hours": 24,
    "member_access_notifications": 1,
    "notification_prefs": dict(DEFAULT_NOTIFICATION_PREFS),
    "leaderboard_enabled": 1,
    "allow_no_membership_access": 0,
}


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


def _add_days(d: str, n: int) -> str:
    return (dt.date.fromisoformat(d) + dt.timedelta(days=n)).isoformat()


def slugify_gym(name: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "", (name or "").lower())
    return base[:40] if base else "gym"


def unique_slug(c, name_or_slug: str, exclude_gym_id=None) -> str:
    base = slugify_gym(name_or_slug)
    candidate = base
    suffix = 2
    while True:
        row = _one(
            c,
            "SELECT id FROM gyms WHERE slug=?" + (" AND id<>?" if exclude_gym_id else ""),
            *((candidate, exclude_gym_id) if exclude_gym_id else (candidate,)),
        )
        if not row:
            return candidate
        candidate = f"{base[:34]}-{suffix}"
        suffix += 1


def unique_workspace_id(c, slug: str) -> str:
    candidate = slug
    suffix = 2
    while _one(c, "SELECT gym_id FROM gym_integrations WHERE workspace_id=?", candidate):
        candidate = f"{slug[:32]}-{suffix}"
        suffix += 1
    return candidate


def gym_local_today(gym, zone_fn=None) -> str:
    tz_name = (gym or {}).get("timezone") or "Asia/Kolkata"
    if zone_fn:
        try:
            return dt.datetime.now(zone_fn(tz_name)).date().isoformat()
        except Exception:
            pass
    return dt.datetime.now(dt.timezone(dt.timedelta(hours=5, minutes=30))).date().isoformat()


def _parse_notification_prefs(raw) -> dict:
    prefs = dict(DEFAULT_NOTIFICATION_PREFS)
    if isinstance(raw, str) and raw.strip():
        try:
            raw = json.loads(raw)
        except ValueError:
            raw = {}
    if isinstance(raw, dict):
        for k in DEFAULT_NOTIFICATION_PREFS:
            if k in raw:
                prefs[k] = bool(raw[k])
    return prefs


def record_access_history(
    c,
    gym_id,
    member_id,
    account_id,
    event,
    actor,
    reason="",
    details=None,
    *,
    previous_state="",
    new_state="",
    reason_code="",
    trigger_event="",
):
    c.execute(
        """INSERT INTO app_access_history(
            id,gym_id,member_id,account_id,event,actor,reason,details,created_at,
            previous_state,new_state,reason_code,trigger_event
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (
            _uid(),
            gym_id,
            member_id,
            account_id or "",
            event,
            actor or "system",
            (reason or "")[:300],
            json.dumps(details or {}),
            _now(),
            str(previous_state or "")[:60],
            str(new_state or "")[:60],
            str(reason_code or "")[:60],
            str(trigger_event or event)[:60],
        ),
    )


def add_member_notification(c, gym_id, member_id, kind, title, message, pol=None, dedup_key=""):
    if not member_id:
        return None
    if pol is None:
        pol = gym_policy(c, gym_id)
    if not pol.get("member_access_notifications", 1):
        return None
    cat = NOTIFICATION_CATEGORY.get(kind)
    prefs = _parse_notification_prefs(pol.get("notification_prefs"))
    if cat and not prefs.get(cat, True):
        return None
    clean_dedup = str(dedup_key or "").strip()[:160]
    if clean_dedup:
        existing = _one(
            c,
            "SELECT id FROM member_notifications WHERE gym_id=? AND member_id=? AND dedup_key=?",
            gym_id,
            member_id,
            clean_dedup,
        )
    else:
        day_prefix = _now()[:10]
        existing = _one(
            c,
            """SELECT id FROM member_notifications
            WHERE gym_id=? AND member_id=? AND kind=? AND title=? AND substr(created_at,1,10)=?""",
            gym_id,
            member_id,
            kind,
            title[:120],
            day_prefix,
        )
    if existing:
        return existing["id"]
    nid = _uid()
    c.execute(
        """INSERT INTO member_notifications(id,gym_id,member_id,kind,title,message,dedup_key,created_at)
        VALUES (?,?,?,?,?,?,?,?)""",
        (nid, gym_id, member_id, kind[:40], title[:120], message[:400], clean_dedup, _now()),
    )
    return nid


def ensure_default_policy(c, gym_id, new_gym=True):
    if _one(c, "SELECT gym_id FROM gym_policies WHERE gym_id=?", gym_id):
        return
    if new_gym:
        d = DEFAULT_NEW_GYM_POLICY
        c.execute(
            """INSERT INTO gym_policies(
                gym_id,plan_id,desk_override,reminders,reminder_days,
                allow_desk_invite,allow_desk_access_control,require_owner_approval_on_invite,
                expiry_access_policy,expiry_grace_days,invite_expiry_days,offline_grant_hours,leaderboard_enabled,
                auto_grant_eligible,auto_restrict_expired,auto_restrict_overdue,payment_grace_days,
                allow_partial_payment,auto_restore_on_renewal,auto_restore_on_payment,
                offline_access_enabled,member_access_notifications,notification_prefs,allow_no_membership_access
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                gym_id,
                d["plan_id"],
                d["desk_override"],
                d["reminders"],
                json.dumps(d["reminder_days"]),
                d["allow_desk_invite"],
                d["allow_desk_access_control"],
                d["require_owner_approval_on_invite"],
                d["expiry_access_policy"],
                d["expiry_grace_days"],
                d["invite_expiry_days"],
                d["offline_grant_hours"],
                d["leaderboard_enabled"],
                d["auto_grant_eligible"],
                d["auto_restrict_expired"],
                d["auto_restrict_overdue"],
                d["payment_grace_days"],
                d["allow_partial_payment"],
                d["auto_restore_on_renewal"],
                d["auto_restore_on_payment"],
                d["offline_access_enabled"],
                d["member_access_notifications"],
                json.dumps(d["notification_prefs"]),
                d["allow_no_membership_access"],
            ),
        )
    else:
        c.execute("INSERT INTO gym_policies(gym_id,plan_id) VALUES (?,NULL)", (gym_id,))


def gym_policy(c, gym_id):
    row = _one(
        c,
        """SELECT plan_id,desk_override,reminders,reminder_days,
        allow_desk_invite,allow_desk_access_control,require_owner_approval_on_invite,
        expiry_access_policy,expiry_grace_days,invite_expiry_days,offline_grant_hours,leaderboard_enabled,
        auto_grant_eligible,auto_restrict_expired,auto_restrict_overdue,payment_grace_days,
        allow_partial_payment,auto_restore_on_renewal,auto_restore_on_payment,
        offline_access_enabled,member_access_notifications,notification_prefs,allow_no_membership_access
        FROM gym_policies WHERE gym_id=?""",
        gym_id,
    )
    if not row:
        return {
            "plan_id": None,
            "desk_override": 0,
            "reminders": 1,
            "reminder_days": [7, 3, 0],
            "allow_desk_invite": 1,
            "allow_desk_access_control": 0,
            "require_owner_approval_on_invite": 0,
            "expiry_access_policy": "keep_enabled",
            "expiry_grace_days": 0,
            "invite_expiry_days": 7,
            "offline_grant_hours": 24,
            "leaderboard_enabled": 1,
            "auto_grant_eligible": 1,
            "auto_restrict_expired": 0,
            "auto_restrict_overdue": 0,
            "payment_grace_days": 3,
            "allow_partial_payment": 1,
            "auto_restore_on_renewal": 1,
            "auto_restore_on_payment": 1,
            "offline_access_enabled": 1,
            "member_access_notifications": 1,
            "notification_prefs": dict(DEFAULT_NOTIFICATION_PREFS),
            "allow_no_membership_access": 0,
        }
    row["reminder_days"] = json.loads(row["reminder_days"] or "[7,3,0]")
    row["notification_prefs"] = _parse_notification_prefs(row.get("notification_prefs"))
    return row


def resolve_gym_public(c, identifier: str):
    ident = (identifier or "").strip().lower()
    if not ident:
        return None, None
    gym = _one(c, "SELECT * FROM gyms WHERE lower(slug)=? OR id=?", ident, identifier.strip())
    mapping = None
    if gym:
        mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", gym["id"])
    else:
        mapping = _one(c, "SELECT * FROM gym_integrations WHERE lower(workspace_id)=?", ident)
        if mapping:
            gym = _one(c, "SELECT * FROM gyms WHERE id=?", mapping["gym_id"])
    return gym, mapping


def public_gym_branding(c, gym, mapping, access_fn):
    if not gym:
        return None
    app_entitled, _ = access_fn(gym)
    is_active = bool(
        app_entitled
        and gym["enabled"]
        and gym.get("provisioning_status", "Active") == "Active"
        and mapping
    )
    return {
        "gym_id": gym["id"],
        "slug": gym.get("slug") or slugify_gym(gym["name"]),
        "workspace_id": mapping["workspace_id"] if mapping else None,
        "name": gym["name"],
        "primary_color": gym.get("primary_color") or gym.get("accent") or "#0762DA",
        "accent": gym.get("accent") or "#0762DA",
        "logo": gym.get("logo") or "",
        "location": gym.get("location") or "",
        "city": gym.get("city") or "",
        "phone": gym.get("phone") or "",
        "email": gym.get("email") or "",
        "timezone": gym.get("timezone") or "Asia/Kolkata",
        "provisioning_status": gym.get("provisioning_status") or "Pending",
        "app_enabled": is_active,
        "subscription_active": bool(app_entitled and gym["enabled"]),
        "entry_url": opengym_bridge.gym_entry_url(gym.get("slug") or ""),
    }


def touch_integration_sync(c, gym_id: str, error: str = None):
    """Record the latest actual openGym integration sync success or failure without exposing secrets."""
    if not gym_id:
        return
    if error is None:
        c.execute(
            "UPDATE gym_integrations SET last_sync=?, last_error=NULL WHERE gym_id=?",
            (_now(), gym_id),
        )
    else:
        clean_err = re.sub(r"Bearer\s+\S+", "Bearer [redacted]", str(error))[:250]
        c.execute(
            "UPDATE gym_integrations SET last_error=? WHERE gym_id=?",
            (clean_err, gym_id),
        )


def provision_gym_workspace(c, gym_id, actor="system", workspace_id=None):
    """Idempotent, retry-safe provisioning of Loopveil gym -> openGym workspace & native org."""
    gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
    if not gym:
        return {"ok": False, "status": "Failed", "error": "Gym not found"}

    if not gym.get("slug"):
        slug = unique_slug(c, gym["name"], gym["id"])
        c.execute("UPDATE gyms SET slug=? WHERE id=?", (slug, gym_id))
        gym["slug"] = slug

    mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", gym_id)
    if mapping:
        ws_id = mapping["workspace_id"]
    else:
        ws_id = (workspace_id or "").strip() or unique_workspace_id(c, gym["slug"])
        c.execute("INSERT INTO gym_integrations(gym_id, workspace_id) VALUES (?, ?)", (gym_id, ws_id))
        mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", gym_id)

    op = _one(c, "SELECT * FROM gym_provisioning_ops WHERE gym_id=? ORDER BY updated_at DESC LIMIT 1", gym_id)
    ts = _now()
    if op:
        c.execute(
            "UPDATE gym_provisioning_ops SET status='Provisioning', attempts=attempts+1, updated_at=?, actor=? WHERE id=?",
            (ts, actor, op["id"]),
        )
        op_id = op["id"]
    else:
        op_id = _uid()
        c.execute(
            """INSERT INTO gym_provisioning_ops(id,gym_id,workspace_id,status,opengym_gym_id,actor,error,attempts,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?)""",
            (op_id, gym_id, ws_id, "Provisioning", mapping.get("opengym_gym_id") or "", actor, "", 1, ts, ts),
        )

    c.execute("UPDATE gyms SET provisioning_status='Provisioning', provisioning_error='' WHERE id=?", (gym_id,))

    contact = ", ".join(x for x in (gym.get("phone"), gym.get("email"), gym.get("location")) if x)
    res = opengym_bridge.opengym_api_call(
        ws_id,
        "/api/integration/provision-gym",
        {
            "gym_id": gym_id,
            "slug": gym["slug"],
            "name": gym["name"],
            "contact": contact,
            "disabled": not bool(gym["enabled"]),
            "opengym_gym_id": mapping.get("opengym_gym_id") or "",
        },
    )
    now_ts = _now()
    if res.get("ok"):
        og_gid = res.get("opengym_gym_id") or mapping.get("opengym_gym_id") or ""
        c.execute(
            "UPDATE gym_integrations SET opengym_gym_id=?, provisioned_at=?, last_error=NULL WHERE gym_id=?",
            (og_gid, now_ts, gym_id),
        )
        status = "Suspended" if not gym["enabled"] else "Active"
        c.execute(
            "UPDATE gyms SET provisioning_status=?, provisioning_error='', provisioned_at=COALESCE(provisioned_at, ?) WHERE id=?",
            (status, now_ts, gym_id),
        )
        c.execute(
            "UPDATE gym_provisioning_ops SET status=?, opengym_gym_id=?, error='', updated_at=? WHERE id=?",
            (status, og_gid, now_ts, op_id),
        )
        return {"ok": True, "status": status, "workspace_id": ws_id, "opengym_gym_id": og_gid}

    if res.get("skipped"):
        status = "Suspended" if not gym["enabled"] else "Active"
        c.execute(
            "UPDATE gyms SET provisioning_status=?, provisioning_error='', provisioned_at=COALESCE(provisioned_at, ?) WHERE id=?",
            (status, now_ts, gym_id),
        )
        c.execute(
            "UPDATE gym_provisioning_ops SET status=?, error='', updated_at=? WHERE id=?",
            (status, now_ts, op_id),
        )
        return {"ok": True, "status": status, "workspace_id": ws_id, "opengym_gym_id": mapping.get("opengym_gym_id") or ""}

    err = str(res.get("reason") or "openGym provisioning failed")[:300]
    c.execute("UPDATE gyms SET provisioning_status='Failed', provisioning_error=? WHERE id=?", (err, gym_id))
    c.execute("UPDATE gym_provisioning_ops SET status='Failed', error=?, updated_at=? WHERE id=?", (err, now_ts, op_id))
    return {"ok": False, "status": "Failed", "workspace_id": ws_id, "error": err}


def sync_member_to_opengym(c, gym_id, account_id, active: bool, gate: dict = None):
    if not account_id:
        return
    mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", gym_id)
    if not mapping:
        return
    gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
    payload = {
        "gym_id": gym_id,
        "slug": gym.get("slug") if gym else "",
        "name": gym.get("name") if gym else "",
        "opengym_gym_id": mapping.get("opengym_gym_id") or "",
        "account_id": account_id,
        "active": bool(active),
    }
    if gate:
        payload.update(
            {
                "access_status": gate.get("access_status"),
                "state": gate.get("state"),
                "reason_code": gate.get("reason_code"),
                "reason": gate.get("reason") or gate.get("message") or "",
                "outstanding_amount": gate.get("outstanding_amount", 0),
                "membership_status": gate.get("membership_status"),
                "payment_status": gate.get("payment_status"),
            }
        )
    res = opengym_bridge.opengym_api_call(
        mapping["workspace_id"],
        "/api/integration/sync-member",
        payload,
    )
    if res.get("ok"):
        touch_integration_sync(c, gym_id)
    elif not res.get("skipped"):
        touch_integration_sync(c, gym_id, error=res.get("reason") or "Member sync failed")


def compute_membership_and_payment(c, gym_id, member_id, local_today: str, pol: dict, terms_list=None, paid_map=None):
    """Calculate membership validity and payment status directly from terms & non-reversed payments."""
    if terms_list is None:
        terms_list = _rows(
            c,
            """SELECT id,name,plan_id,start,end,fee,payment_due_date,discount_amount,
            cancelled_at,cancelled_by,cancellation_reason
            FROM terms WHERE gym_id=? AND member_id=? ORDER BY start, id""",
            gym_id,
            member_id,
        )
    if paid_map is None:
        paid_map = {
            r["term_id"]: int(r["total"] or 0)
            for r in _rows(
                c,
                """SELECT term_id, COALESCE(SUM(amount), 0) AS total
                FROM payments WHERE gym_id=? AND member_id=? AND reversed_day IS NULL GROUP BY term_id""",
                gym_id,
                member_id,
            )
        }

    live_terms = [t for t in terms_list if not t.get("cancelled_at")]
    cancelled_terms = [t for t in terms_list if t.get("cancelled_at")]

    active_terms = [t for t in live_terms if t["start"] <= local_today <= t["end"]]
    upcoming_terms = [t for t in live_terms if t["start"] > local_today]
    past_terms = [t for t in live_terms if t["end"] < local_today]

    if active_terms:
        membership_status = "active"
        focus_term = active_terms[-1]
    elif upcoming_terms:
        membership_status = "upcoming"
        focus_term = upcoming_terms[0]
    elif past_terms:
        membership_status = "expired"
        focus_term = past_terms[-1]
    elif cancelled_terms:
        membership_status = "cancelled"
        focus_term = cancelled_terms[-1]
    else:
        membership_status = "none"
        focus_term = None

    total_fee = sum(int(t["fee"] or 0) for t in live_terms)
    total_paid = sum(paid_map.get(t["id"], 0) for t in live_terms)
    outstanding_amount = max(0, total_fee - total_paid)

    payment_grace_days = int(pol.get("payment_grace_days") if pol.get("payment_grace_days") is not None else 3)
    allow_partial = bool(pol.get("allow_partial_payment", 1))

    has_overdue = False
    in_payment_grace = False
    payment_grace_ends_at = None
    earliest_overdue_due = None
    earliest_overdue_term_id = None
    upcoming_due_date = None
    upcoming_due_term_id = None
    soon_cutoff = _add_days(local_today, 3)

    for t in live_terms:
        fee = int(t["fee"] or 0)
        if fee <= 0:
            continue
        t_paid = paid_map.get(t["id"], 0)
        t_due = max(0, fee - t_paid)
        if t_due <= 0:
            continue
        due_date = t.get("payment_due_date") or t["start"]
        grace_end = _add_days(due_date, payment_grace_days)
        if local_today > grace_end:
            # Past due date + grace period: overdue if nothing paid, or if partial payments are disallowed.
            if t_paid == 0 or not allow_partial:
                has_overdue = True
                if earliest_overdue_due is None or due_date < earliest_overdue_due:
                    earliest_overdue_due = due_date
                    earliest_overdue_term_id = t["id"]
        elif local_today > due_date:
            in_payment_grace = True
            if payment_grace_ends_at is None or grace_end > payment_grace_ends_at:
                payment_grace_ends_at = grace_end
        elif local_today <= due_date <= soon_cutoff:
            if upcoming_due_date is None or due_date < upcoming_due_date:
                upcoming_due_date = due_date
                upcoming_due_term_id = t["id"]

    if not live_terms:
        payment_status = "none"
    elif total_fee == 0:
        payment_status = "complimentary"
    elif outstanding_amount == 0:
        payment_status = "paid"
    elif has_overdue:
        payment_status = "overdue"
    elif total_paid > 0:
        payment_status = "partial"
    else:
        payment_status = "due"

    latest_expired_on = past_terms[-1]["end"] if past_terms else None
    days_past_expiry = (
        (dt.date.fromisoformat(local_today) - dt.date.fromisoformat(latest_expired_on)).days
        if latest_expired_on
        else 0
    )

    expiring_soon_term = None
    if active_terms:
        cur_end = active_terms[-1]["end"]
        has_next = any(t["start"] == _add_days(cur_end, 1) for t in upcoming_terms)
        if not has_next and local_today <= cur_end <= soon_cutoff:
            expiring_soon_term = active_terms[-1]

    return {
        "membership_status": membership_status,
        "payment_status": payment_status,
        "outstanding_amount": outstanding_amount,
        "total_fee": total_fee,
        "total_paid": total_paid,
        "focus_term_id": focus_term["id"] if focus_term else None,
        "plan_name": focus_term["name"] if focus_term else "",
        "start_date": focus_term["start"] if focus_term else None,
        "expiry_date": focus_term["end"] if focus_term else None,
        "latest_expired_on": latest_expired_on,
        "days_past_expiry": days_past_expiry,
        "in_payment_grace": in_payment_grace,
        "payment_grace_ends_at": payment_grace_ends_at,
        "earliest_overdue_due": earliest_overdue_due,
        "earliest_overdue_term_id": earliest_overdue_term_id,
        "upcoming_due_date": upcoming_due_date,
        "upcoming_due_term_id": upcoming_due_term_id,
        "expiring_soon_term_id": expiring_soon_term["id"] if expiring_soon_term else None,
        "expiring_soon_end": expiring_soon_term["end"] if expiring_soon_term else None,
        "cancellation_reason": focus_term.get("cancellation_reason", "") if membership_status == "cancelled" and focus_term else "",
        "live_terms_count": len(live_terms),
        "cancelled_terms_count": len(cancelled_terms),
    }


def _build_decision(
    *,
    allowed: bool,
    access_status: str,
    state: str,
    reason_code: str,
    message: str,
    gym: dict = None,
    branding: dict = None,
    member: dict = None,
    link: dict = None,
    pol: dict = None,
    fin: dict = None,
    linking_status: str = "unlinked",
    manual_permission: str = "none",
    gym_entitlement: str = "active",
    features_restricted: bool = False,
    in_grace_period: bool = False,
    grace_period_ends_at: str = None,
    offline_grant: dict = None,
    req: dict = None,
):
    fin = fin or {}
    return {
        "allowed": bool(allowed),
        "access_status": access_status,
        "state": state,
        "reason_code": reason_code,
        "reason": message,
        "message": message,
        "gym_id": gym["id"] if gym else None,
        "member_id": member["id"] if member else (link["member_id"] if link else None),
        "member": member,
        "link": link,
        "policy": pol,
        "request": req,
        "gym": branding,
        "membership_status": "archived" if (member and member.get("archived")) else fin.get("membership_status", "none"),
        "payment_status": fin.get("payment_status", "none"),
        "outstanding_amount": int(fin.get("outstanding_amount") or 0),
        "membership_starts_at": fin.get("start_date"),
        "membership_expires_at": fin.get("expiry_date"),
        "expired_on": fin.get("latest_expired_on"),
        "plan_name": fin.get("plan_name", ""),
        "grace_period_ends_at": grace_period_ends_at,
        "in_grace_period": bool(in_grace_period),
        "features_restricted": bool(features_restricted),
        "suspended_until": (link.get("suspended_until") or None) if link else None,
        "linking_status": linking_status,
        "manual_permission": manual_permission,
        "gym_entitlement": gym_entitlement,
        "offline_grant": offline_grant,
        "evaluated_at": _now(),
    }


def evaluate_member_access(
    c,
    gym,
    mapping,
    member_row,
    link_row,
    req_row,
    invite_row,
    access_fn,
    local_today: str,
    *,
    issue_grant: bool = False,
    account_id: str = None,
    terms_list=None,
    paid_map=None,
    pol=None,
):
    """Central 12-step member access control evaluation engine (single source of truth)."""
    branding = public_gym_branding(c, gym, mapping, access_fn)
    if not gym or not mapping:
        return _build_decision(
            allowed=False,
            access_status="GYM_SUBSCRIPTION_INACTIVE",
            state="no_gym_selected",
            reason_code="GYM_WORKSPACE_MISSING",
            message="Gym workspace not found",
            gym=gym,
            branding=branding,
            gym_entitlement="inactive",
        )

    pol = pol or gym_policy(c, gym["id"])
    app_entitled, crm_entitled = access_fn(gym)

    # Compute financial/membership details when member exists so Studio dashboard always shows accurate columns.
    fin = (
        compute_membership_and_payment(c, gym["id"], member_row["id"], local_today, pol, terms_list=terms_list, paid_map=paid_map)
        if member_row
        else {}
    )

    # Determine linking & manual permission independently of gym entitlement.
    now_epoch = time.time()
    if link_row:
        st = link_row.get("status") or ("enabled" if link_row["active"] else "revoked")
        if st == "enabled" and link_row["active"]:
            linking_status = "linked"
            manual_permission = "enabled"
        elif st == "pending_approval":
            linking_status = "pending_approval"
            manual_permission = "pending_approval"
        elif st == "suspended":
            linking_status = "linked"
            manual_permission = "suspended"
        elif st == "rejected":
            linking_status = "rejected"
            manual_permission = "rejected"
        else:
            linking_status = "revoked"
            manual_permission = "revoked"
    elif req_row and req_row["status"] == "pending_approval":
        linking_status = "pending_approval"
        manual_permission = "pending_approval"
    elif req_row and req_row["status"] == "rejected":
        linking_status = "rejected"
        manual_permission = "rejected"
    elif invite_row and not invite_row["revoked"] and not invite_row["consumed"] and invite_row["expires"] > now_epoch:
        linking_status = "invited"
        manual_permission = "none"
    elif invite_row and invite_row["revoked"]:
        linking_status = "revoked"
        manual_permission = "revoked"
    else:
        linking_status = "unlinked"
        manual_permission = "none"

    # Step 3 & 4: Gym software subscription and package entitlement (Layer A).
    if not gym["enabled"] or gym.get("provisioning_status") == "Suspended":
        return _build_decision(
            allowed=False,
            access_status="GYM_SUBSCRIPTION_INACTIVE",
            state="subscription_unavailable",
            reason_code="GYM_SUBSCRIPTION_INACTIVE",
            message=f"{gym['name']}'s digital services are temporarily unavailable.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
            gym_entitlement="subscription_inactive",
        )
    if gym.get("pack") == "CRM Only":
        return _build_decision(
            allowed=False,
            access_status="PACKAGE_NOT_ENTITLED",
            state="subscription_unavailable",
            reason_code="PACKAGE_NOT_ENTITLED",
            message=f"{gym['name']}'s current subscription package does not include fitness app access.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
            gym_entitlement="package_not_entitled",
        )
    if not app_entitled:
        return _build_decision(
            allowed=False,
            access_status="GYM_SUBSCRIPTION_INACTIVE",
            state="subscription_unavailable",
            reason_code="GYM_SUBSCRIPTION_INACTIVE",
            message=f"{gym['name']} does not currently have an active Loopveil app subscription.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
            gym_entitlement="subscription_inactive",
        )

    # Step 1 (gate call): Authenticated identity.
    if issue_grant and not account_id:
        return _build_decision(
            allowed=False,
            access_status="NOT_INVITED",
            state="not_signed_in",
            reason_code="NOT_SIGNED_IN",
            message="Sign in required",
            gym=gym,
            branding=branding,
            pol=pol,
        )

    # Step 5: Member account linking / invitation / request.
    if not link_row:
        if req_row and req_row["status"] == "pending_approval":
            return _build_decision(
                allowed=False,
                access_status="PENDING_APPROVAL",
                state="pending_approval",
                reason_code="PENDING_APPROVAL",
                message="Your access request is awaiting approval from your gym.",
                gym=gym,
                branding=branding,
                member=member_row,
                pol=pol,
                fin=fin,
                req=req_row,
                linking_status=linking_status,
                manual_permission=manual_permission,
            )
        if req_row and req_row["status"] == "rejected":
            return _build_decision(
                allowed=False,
                access_status="REJECTED",
                state="rejected",
                reason_code="REQUEST_REJECTED",
                message=req_row["rejection_reason"] or "Your access request was declined by the gym.",
                gym=gym,
                branding=branding,
                member=member_row,
                pol=pol,
                fin=fin,
                req=req_row,
                linking_status=linking_status,
                manual_permission=manual_permission,
            )
        if invite_row and not invite_row["revoked"] and not invite_row["consumed"]:
            expired_inv = invite_row["expires"] <= now_epoch
            return _build_decision(
                allowed=False,
                access_status="INVITED",
                state="invitation_pending",
                reason_code="INVITATION_EXPIRED" if expired_inv else "INVITATION_PENDING",
                message="Invitation expired; resend a new invitation." if expired_inv else "Invitation sent; awaiting member acceptance.",
                gym=gym,
                branding=branding,
                member=member_row,
                pol=pol,
                fin=fin,
                linking_status="invited",
                manual_permission=manual_permission,
            )
        if invite_row and invite_row["revoked"]:
            return _build_decision(
                allowed=False,
                access_status="REVOKED_MANUAL",
                state="revoked",
                reason_code="INVITATION_REVOKED",
                message="Access invitation was revoked by the gym.",
                gym=gym,
                branding=branding,
                member=member_row,
                pol=pol,
                fin=fin,
                linking_status="revoked",
                manual_permission="revoked",
            )
        return _build_decision(
            allowed=False,
            access_status="NOT_INVITED",
            state="invitation_required",
            reason_code="NOT_INVITED",
            message="Ask your gym for an invitation link or request access below.",
            gym=gym,
            branding=branding,
            member=member_row,
            pol=pol,
            fin=fin,
            linking_status="unlinked",
            manual_permission="none",
        )

    # Step 7a: Archived member.
    if not member_row or member_row.get("archived"):
        return _build_decision(
            allowed=False,
            access_status="REVOKED_ARCHIVED",
            state="revoked",
            reason_code="MEMBER_ARCHIVED",
            message=f"Your access to {gym['name']} has been disabled. Please contact your gym administrator.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )

    # Step 6: Required approval on link.
    st = link_row.get("status") or ("enabled" if link_row["active"] else "revoked")
    if st == "pending_approval":
        return _build_decision(
            allowed=False,
            access_status="PENDING_APPROVAL",
            state="pending_approval",
            reason_code="PENDING_APPROVAL",
            message="Your access request is awaiting approval from your gym.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )
    if st == "rejected":
        return _build_decision(
            allowed=False,
            access_status="REJECTED",
            state="rejected",
            reason_code="ACCESS_REJECTED",
            message=link_row.get("status_reason") or "Access request was declined.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )

    # Step 7b: Cancelled membership (cannot be bypassed).
    if fin.get("membership_status") == "cancelled":
        return _build_decision(
            allowed=False,
            access_status="REVOKED_CANCELLED",
            state="membership_cancelled",
            reason_code="MEMBERSHIP_CANCELLED",
            message=f"Your membership with {gym['name']} has been cancelled. Please contact your gym administrator for assistance.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )

    # Step 8: Manual revocation (automatic renewal/payment never silently overrides this).
    if st == "revoked" or (not link_row["active"] and st != "suspended"):
        is_cancel_reason = "cancel" in (link_row.get("status_reason") or "").lower()
        return _build_decision(
            allowed=False,
            access_status="REVOKED_CANCELLED" if is_cancel_reason else "REVOKED_MANUAL",
            state="membership_cancelled" if is_cancel_reason else "revoked",
            reason_code="MEMBERSHIP_CANCELLED" if is_cancel_reason else "MANUAL_REVOCATION",
            message=link_row.get("status_reason") or f"Your access to {gym['name']} has been disabled. Please contact your gym administrator.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )

    # Step 9: Manual suspension (and auto-expiry of timed manual suspension).
    if st == "suspended":
        suspended_until = (link_row.get("suspended_until") or "").strip()
        if suspended_until and local_today > suspended_until[:10]:
            if issue_grant:
                ts_now = _now()
                c.execute(
                    """UPDATE app_account_links SET active=1, status='enabled', suspended_until='',
                    status_reason='', auto_restricted_reason='', restriction_reason='', access_reason_code='ELIGIBLE',
                    access_restored_at=?, status_changed_by='system', status_changed_at=?, updated_by='system', updated_at=?
                    WHERE gym_id=? AND member_id=?""",
                    (ts_now, ts_now, ts_now, gym["id"], member_row["id"]),
                )
                record_access_history(
                    c,
                    gym["id"],
                    member_row["id"],
                    link_row["account_id"],
                    "suspension_expired",
                    "system",
                    f"Suspension end date ({suspended_until}) passed",
                    previous_state="SUSPENDED_MANUAL",
                    new_state="ACTIVE",
                    reason_code="SUSPENSION_EXPIRED",
                    trigger_event="suspension_expired",
                )
                add_member_notification(
                    c,
                    gym["id"],
                    member_row["id"],
                    "access_restored",
                    "App access restored",
                    f"Your temporary suspension at {gym['name']} has ended.",
                    pol=pol,
                    dedup_key=f"suspension_expired:{suspended_until}",
                )
            link_row = {**link_row, "active": 1, "status": "enabled", "suspended_until": "", "status_reason": ""}
            manual_permission = "enabled"
        else:
            return _build_decision(
                allowed=False,
                access_status="SUSPENDED_MANUAL",
                state="suspended",
                reason_code="MANUAL_SUSPENSION",
                message=link_row.get("status_reason") or "Your gym application access is temporarily suspended. Please contact your gym administrator.",
                gym=gym,
                branding=branding,
                member=member_row,
                link=link_row,
                pol=pol,
                fin=fin,
                linking_status=linking_status,
                manual_permission=manual_permission,
            )

    # Step 10: Membership validity and expiry grace period.
    features_restricted = False
    in_grace = False
    grace_ends_at = None
    m_status = fin.get("membership_status", "none")
    if crm_entitled and m_status == "none" and not pol.get("allow_no_membership_access", 0):
        return _build_decision(
            allowed=False,
            access_status="SUSPENDED_MEMBERSHIP",
            state="membership_required",
            reason_code="NO_ACTIVE_MEMBERSHIP",
            message=f"No active membership is currently on file for your account at {gym['name']}. Please contact your gym to activate a membership plan.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )
    if crm_entitled and m_status == "upcoming" and not pol.get("allow_no_membership_access", 0):
        return _build_decision(
            allowed=False,
            access_status="SUSPENDED_MEMBERSHIP",
            state="membership_upcoming",
            reason_code="MEMBERSHIP_NOT_STARTED",
            message=f"Your {gym['name']} membership starts on {fin.get('start_date')}. Please contact your gym for assistance.",
            gym=gym,
            branding=branding,
            member=member_row,
            link=link_row,
            pol=pol,
            fin=fin,
            linking_status=linking_status,
            manual_permission=manual_permission,
        )
    if m_status == "expired":
        latest_end = fin["latest_expired_on"]
        days_past = fin["days_past_expiry"]
        exp_policy = pol.get("expiry_access_policy") or "keep_enabled"
        auto_restrict_exp = bool(pol.get("auto_restrict_expired"))
        grace_days = int(pol.get("expiry_grace_days") or 0)

        if exp_policy == "suspend_access":
            return _build_decision(
                allowed=False,
                access_status="SUSPENDED_MEMBERSHIP",
                state="membership_expired",
                reason_code="MEMBERSHIP_EXPIRED",
                message=f"Your {gym['name']} membership expired on {latest_end}. Please renew your membership to regain access to your gym's services.",
                gym=gym,
                branding=branding,
                member=member_row,
                link=link_row,
                pol=pol,
                fin=fin,
                linking_status=linking_status,
                manual_permission=manual_permission,
            )
        if exp_policy == "grace_period" or (auto_restrict_exp and exp_policy == "keep_enabled"):
            if days_past > grace_days:
                return _build_decision(
                    allowed=False,
                    access_status="SUSPENDED_MEMBERSHIP",
                    state="membership_expired",
                    reason_code="MEMBERSHIP_EXPIRED",
                    message=f"Your {gym['name']} membership expired on {latest_end}. Please renew your membership to regain access to your gym's services.",
                    gym=gym,
                    branding=branding,
                    member=member_row,
                    link=link_row,
                    pol=pol,
                    fin=fin,
                    linking_status=linking_status,
                    manual_permission=manual_permission,
                )
            in_grace = True
            grace_ends_at = _add_days(latest_end, grace_days)
        elif exp_policy == "restrict_features":
            features_restricted = True

    # Step 11: Payment eligibility and overdue grace period.
    if pol.get("auto_restrict_overdue"):
        if fin.get("payment_status") == "overdue":
            return _build_decision(
                allowed=False,
                access_status="SUSPENDED_PAYMENT",
                state="payment_overdue",
                reason_code="PAYMENT_OVERDUE",
                message="Your gym application access is temporarily suspended due to an outstanding membership payment. Please contact your gym to clear your dues.",
                gym=gym,
                branding=branding,
                member=member_row,
                link=link_row,
                pol=pol,
                fin=fin,
                linking_status=linking_status,
                manual_permission=manual_permission,
            )
        if fin.get("in_payment_grace"):
            in_grace = True
            p_grace_end = fin.get("payment_grace_ends_at")
            if p_grace_end and (not grace_ends_at or p_grace_end < grace_ends_at):
                grace_ends_at = p_grace_end

    # Step 12: Access granted (Active or Grace Period).
    offline_grant = None
    if issue_grant and account_id:
        c.execute(
            "UPDATE app_account_links SET last_verified_at=? WHERE member_id=? AND gym_id=?",
            (_now(), member_row["id"], gym["id"]),
        )
        if pol.get("offline_access_enabled", 1):
            offline_grant = issue_offline_grant(
                c,
                mapping["workspace_id"],
                gym["id"],
                member_row["id"],
                account_id,
                pol.get("offline_grant_hours", 24),
            )
        else:
            c.execute(
                "UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=? AND revoked=0",
                (gym["id"], member_row["id"]),
            )
            offline_grant = {"offline_access_allowed": False, "expires_at": 0}

    return _build_decision(
        allowed=True,
        access_status="GRACE_PERIOD" if in_grace else "ACTIVE",
        state="enabled",
        reason_code="GRACE_PERIOD" if in_grace else "ELIGIBLE",
        message="Gym access is in grace period" if in_grace else "Gym access is active",
        gym=gym,
        branding=branding,
        member=member_row,
        link=link_row,
        pol=pol,
        fin=fin,
        linking_status=linking_status,
        manual_permission=manual_permission,
        features_restricted=features_restricted,
        in_grace_period=in_grace,
        grace_period_ends_at=grace_ends_at,
        offline_grant=offline_grant,
    )


def evaluate_member_gate(c, gym, mapping, account_id, access_fn, local_today: str):
    """Authoritative server-side evaluation of member app access gate."""
    if not gym or not mapping:
        return evaluate_member_access(
            c, gym, mapping, None, None, None, None, access_fn, local_today, issue_grant=False
        )
    if not account_id:
        return evaluate_member_access(
            c, gym, mapping, None, None, None, None, access_fn, local_today, issue_grant=True, account_id=""
        )
    g_id = gym["id"]
    link = _one(c, "SELECT * FROM app_account_links WHERE gym_id=? AND account_id=?", g_id, account_id)
    req = _one(c, "SELECT * FROM app_access_requests WHERE gym_id=? AND account_id=?", g_id, account_id)
    person = _one(c, "SELECT * FROM members WHERE id=? AND gym_id=?", link["member_id"], g_id) if link else None
    invite = (
        _one(
            c,
            "SELECT * FROM app_invitations WHERE gym_id=? AND member_id=? ORDER BY rowid DESC LIMIT 1",
            g_id,
            person["id"],
        )
        if person
        else None
    )
    gate = evaluate_member_access(
        c,
        gym,
        mapping,
        person,
        link,
        req,
        invite,
        access_fn,
        local_today,
        issue_grant=True,
        account_id=account_id,
    )
    if not gate["allowed"] and person and gate["access_status"] in (
        "REVOKED_MANUAL",
        "REVOKED_CANCELLED",
        "REVOKED_ARCHIVED",
        "SUSPENDED_MANUAL",
        "SUSPENDED_PAYMENT",
        "SUSPENDED_MEMBERSHIP",
    ):
        c.execute(
            "UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=? AND revoked=0",
            (g_id, person["id"]),
        )
    return gate


def _emit_deadline_notifications(c, gym, member_id, pol, fin):
    if fin.get("expiring_soon_term_id"):
        add_member_notification(
            c,
            gym["id"],
            member_id,
            "membership_expiring_soon",
            "Membership expiring soon",
            f"Your {gym['name']} membership expires on {fin['expiring_soon_end']}. Renew to keep uninterrupted app access.",
            pol=pol,
            dedup_key=f"expiring_soon:{fin['expiring_soon_term_id']}:{fin['expiring_soon_end']}",
        )
    if fin.get("upcoming_due_term_id") and fin.get("outstanding_amount", 0) > 0:
        add_member_notification(
            c,
            gym["id"],
            member_id,
            "payment_due_soon",
            "Payment due soon",
            f"Your {gym['name']} membership payment is due on {fin['upcoming_due_date']}.",
            pol=pol,
            dedup_key=f"payment_due_soon:{fin['upcoming_due_term_id']}:{fin['upcoming_due_date']}",
        )


def recalculate_and_sync_member(c, gym_id, member_id, access_fn, local_today: str, actor="system", trigger_event="recalculate"):
    """Recalculate a single member's effective access, record state transitions, and immediately push state to openGym."""
    gym = _one(c, "SELECT * FROM gyms WHERE id=?", gym_id)
    mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", gym_id)
    person = _one(c, "SELECT * FROM members WHERE id=? AND gym_id=?", member_id, gym_id)
    link = _one(c, "SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?", gym_id, member_id)
    if not gym or not person or not link:
        return None
    invite = _one(c, "SELECT * FROM app_invitations WHERE gym_id=? AND member_id=? ORDER BY rowid DESC LIMIT 1", gym_id, member_id)
    req = _one(c, "SELECT * FROM app_access_requests WHERE gym_id=? AND account_id=?", gym_id, link["account_id"])
    pol = gym_policy(c, gym_id)

    # Lift expired timed manual suspension before evaluation if the end date has passed.
    ts_now = _now()
    if (link.get("status") or "") == "suspended" and (link.get("suspended_until") or "").strip():
        sus_until = link["suspended_until"].strip()
        if local_today > sus_until[:10]:
            c.execute(
                """UPDATE app_account_links SET active=1, status='enabled', suspended_until='',
                status_reason='', auto_restricted_reason='', restriction_reason='', access_reason_code='ELIGIBLE',
                access_restored_at=?, status_changed_by='system', status_changed_at=?, updated_by='system', updated_at=?
                WHERE gym_id=? AND member_id=?""",
                (ts_now, ts_now, ts_now, gym_id, member_id),
            )
            record_access_history(
                c,
                gym_id,
                member_id,
                link["account_id"],
                "suspension_expired",
                "system",
                f"Suspension end date ({sus_until}) passed",
                previous_state="SUSPENDED_MANUAL",
                new_state="ACTIVE",
                reason_code="SUSPENSION_EXPIRED",
                trigger_event=trigger_event,
            )
            add_member_notification(
                c,
                gym_id,
                member_id,
                "access_restored",
                "App access restored",
                f"Your temporary suspension at {gym['name']} has ended.",
                pol=pol,
                dedup_key=f"suspension_expired:{sus_until}",
            )
            link = _one(c, "SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?", gym_id, member_id)

    prev_status = (link.get("last_access_status") or "").strip()
    if not prev_status:
        st_raw = link.get("status") or ("enabled" if link["active"] else "revoked")
        prev_status = {"enabled": "ACTIVE", "suspended": "SUSPENDED_MANUAL", "pending_approval": "PENDING_APPROVAL", "rejected": "REJECTED"}.get(st_raw, "REVOKED_MANUAL")

    fin = compute_membership_and_payment(c, gym_id, member_id, local_today, pol)
    gate = evaluate_member_access(
        c, gym, mapping, person, link, req, invite, access_fn, local_today, issue_grant=False, pol=pol
    )
    new_status = gate["access_status"]
    restr = "" if gate["allowed"] and new_status == "ACTIVE" else gate["message"]
    c.execute(
        """UPDATE app_account_links SET last_evaluated_at=?, last_access_status=?, access_reason_code=?,
        restriction_reason=?, updated_at=? WHERE gym_id=? AND member_id=?""",
        (ts_now, new_status, gate["reason_code"], restr[:300], ts_now, gym_id, member_id),
    )

    if not gate["allowed"]:
        c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=? AND revoked=0", (gym_id, member_id))
        if new_status == "SUSPENDED_MEMBERSHIP":
            if prev_status != new_status and trigger_event == "background_eval":
                record_access_history(
                    c, gym_id, member_id, link["account_id"], "membership_expired", actor, gate["message"],
                    previous_state=prev_status, new_state=new_status, reason_code=gate["reason_code"], trigger_event=trigger_event,
                )
            add_member_notification(
                c, gym_id, member_id, "membership_expired",
                "Membership expired",
                f"Your {gym['name']} membership expired. Renew to restore app access.",
                pol=pol,
                dedup_key=f"expired:{fin.get('latest_expired_on') or local_today}",
            )
        elif new_status == "SUSPENDED_PAYMENT":
            if prev_status != new_status and trigger_event == "background_eval":
                record_access_history(
                    c, gym_id, member_id, link["account_id"], "payment_overdue", actor, gate["message"],
                    previous_state=prev_status, new_state=new_status, reason_code=gate["reason_code"], trigger_event=trigger_event,
                )
            add_member_notification(
                c, gym_id, member_id, "payment_overdue",
                "Payment overdue",
                f"Your {gym['name']} app access is paused due to overdue fees.",
                pol=pol,
                dedup_key=f"overdue:{fin.get('earliest_overdue_term_id') or ''}:{fin.get('earliest_overdue_due') or local_today}",
            )
    else:
        if new_status == "GRACE_PERIOD":
            if prev_status != new_status:
                record_access_history(
                    c, gym_id, member_id, link["account_id"], "grace_period_started", actor,
                    f"Grace period active until {gate.get('grace_period_ends_at') or local_today}",
                    previous_state=prev_status, new_state=new_status, reason_code="GRACE_PERIOD", trigger_event=trigger_event,
                )
            add_member_notification(
                c, gym_id, member_id, "grace_period_started",
                "Membership grace period",
                f"Your {gym['name']} access is currently in a grace period until {gate.get('grace_period_ends_at') or 'renewal'}.",
                pol=pol,
                dedup_key=f"grace:{gate.get('grace_period_ends_at') or local_today}",
            )
        _emit_deadline_notifications(c, gym, member_id, pol, fin)

    if mapping:
        sync_member_to_opengym(c, gym_id, link["account_id"], gate["allowed"], gate=gate)
    return gate


def recalculate_gym_members(c, gym_id, access_fn, local_today: str, actor="system", trigger_event="gym_policy_or_subscription"):
    """Recalculate and sync all linked members for a gym (e.g., on policy/subscription/package change)."""
    links = _rows(c, "SELECT member_id FROM app_account_links WHERE gym_id=?", gym_id)
    for row in links:
        recalculate_and_sync_member(c, gym_id, row["member_id"], access_fn, local_today, actor=actor, trigger_event=trigger_event)


def run_background_access_evaluation(c, access_fn, zone_fn):
    """Evaluate gyms using gym-local dates to detect expiry, overdue grace-period, timed suspensions, and upcoming warnings."""
    gyms = _rows(c, "SELECT * FROM gyms ORDER BY created, id")
    processed = 0
    transitions = 0
    for gym in gyms:
        g_id = gym["id"]
        links = _rows(c, "SELECT * FROM app_account_links WHERE gym_id=?", g_id)
        if not links:
            continue
        local_today = gym_local_today(gym, zone_fn)
        mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", g_id)
        pol = gym_policy(c, g_id)
        for link in links:
            mid = link["member_id"]
            person = _one(c, "SELECT * FROM members WHERE id=? AND gym_id=?", mid, g_id)
            if not person:
                continue
            processed += 1
            invite = _one(c, "SELECT * FROM app_invitations WHERE gym_id=? AND member_id=? ORDER BY rowid DESC LIMIT 1", g_id, mid)
            req = _one(c, "SELECT * FROM app_access_requests WHERE gym_id=? AND account_id=?", g_id, link["account_id"])
            gate = evaluate_member_access(
                c, gym, mapping, person, link, req, invite, access_fn, local_today, issue_grant=False, pol=pol
            )
            prev_status = (link.get("last_access_status") or "").strip()
            sus_expired = (
                (link.get("status") or "") == "suspended"
                and bool((link.get("suspended_until") or "").strip())
                and local_today > link["suspended_until"].strip()[:10]
            )
            has_live_grant = bool(
                not gate["allowed"]
                and _one(c, "SELECT 1 FROM offline_access_grants WHERE gym_id=? AND member_id=? AND revoked=0 LIMIT 1", g_id, mid)
            )
            if sus_expired or prev_status != gate["access_status"] or has_live_grant:
                recalculate_and_sync_member(
                    c, g_id, mid, access_fn, local_today, actor="system", trigger_event="background_eval"
                )
                transitions += 1
            else:
                fin = compute_membership_and_payment(c, g_id, mid, local_today, pol)
                _emit_deadline_notifications(c, gym, mid, pol, fin)
                c.execute(
                    "UPDATE app_account_links SET last_evaluated_at=? WHERE gym_id=? AND member_id=?",
                    (_now(), g_id, mid),
                )
    return {"processed": processed, "transitions": transitions}


def app_status_detail(c, g, mid, access_fn=None, local_today=None):
    link = _one(c, "SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?", g, mid)
    invite = _one(
        c,
        "SELECT * FROM app_invitations WHERE gym_id=? AND member_id=? ORDER BY rowid DESC LIMIT 1",
        g,
        mid,
    )
    req = _one(
        c,
        "SELECT * FROM app_access_requests WHERE gym_id=? AND member_id=? ORDER BY updated_at DESC LIMIT 1",
        g,
        mid,
    )
    integration = _one(c, "SELECT last_error FROM gym_integrations WHERE gym_id=?", g)
    now_epoch = time.time()

    invite_info = None
    if invite:
        invite_info = {
            "id": invite.get("id") or "",
            "created": invite["created"],
            "expires": invite["expires"],
            "expired": bool(invite["expires"] <= now_epoch),
            "revoked": bool(invite["revoked"]),
            "consumed": bool(invite["consumed"]),
            "accepted_at": invite.get("accepted_at") or "",
            "verification_mode": invite.get("verification_mode") or "auto",
            "intended_email": invite.get("intended_email") or "",
            "intended_phone": invite.get("intended_phone") or "",
            "can_resend": bool(not invite["revoked"] and not invite["consumed"] and invite["expires"] > now_epoch and invite.get("request_id")),
        }

    history = _rows(
        c,
        """SELECT id,event,actor,reason,details,created_at,previous_state,new_state,reason_code,trigger_event
        FROM app_access_history
        WHERE gym_id=? AND member_id=? ORDER BY created_at DESC, rowid DESC LIMIT 30""",
        g,
        mid,
    )

    base = {
        "linked": False,
        "linked_at": None,
        "account_id": None,
        "account_name": "",
        "account_email": "",
        "account_email_verified": False,
        "approval_method": None,
        "approved_by": None,
        "approved_at": None,
        "last_verified_at": None,
        "status_reason": "",
        "suspended_until": "",
        "status_changed_by": None,
        "status_changed_at": None,
        "invitation": invite_info,
        "request": req,
        "history": history,
    }

    if link:
        st = link.get("status") or ("enabled" if link["active"] else "revoked")
        base.update(
            {
                "linked": bool(link["active"] and st == "enabled"),
                "linked_at": link["linked_at"],
                "account_id": link["account_id"],
                "account_name": link.get("account_name") or "",
                "account_email": link.get("account_email") or "",
                "account_email_verified": bool(link.get("account_email_verified")),
                "approval_method": link.get("approval_method") or "invite",
                "approved_by": link.get("approved_by"),
                "approved_at": link.get("approved_at"),
                "last_verified_at": link.get("last_verified_at"),
                "status_reason": link.get("status_reason") or "",
                "suspended_until": link.get("suspended_until") or "",
                "status_changed_by": link.get("status_changed_by"),
                "status_changed_at": link.get("status_changed_at"),
            }
        )
        if st == "enabled" and link["active"]:
            base["status"] = "Sync failed" if integration and integration["last_error"] else "Connected"
            base["access_state"] = "enabled"
        elif st == "suspended":
            base["status"] = "Suspended"
            base["access_state"] = "suspended"
        elif st == "pending_approval":
            base["status"] = "Pending approval"
            base["access_state"] = "pending_approval"
        elif st == "rejected":
            base["status"] = "Rejected"
            base["access_state"] = "rejected"
        else:
            base["status"] = "Access revoked"
            base["access_state"] = "revoked"
    elif req and req["status"] == "pending_approval":
        base["status"] = "Pending approval"
        base["access_state"] = "pending_approval"
        base["account_id"] = req["account_id"]
        base["account_name"] = req["account_name"]
        base["account_email"] = req["account_email"]
        base["account_email_verified"] = bool(req["account_email_verified"])
    elif req and req["status"] == "rejected":
        base["status"] = "Rejected"
        base["access_state"] = "rejected"
        base["status_reason"] = req["rejection_reason"]
    elif invite and not invite["revoked"] and not invite["consumed"]:
        expired = invite["expires"] <= now_epoch
        base["status"] = "Invitation expired" if expired else "Invitation pending"
        base["access_state"] = "invitation_pending"
        base["invitation_expired"] = expired
    elif invite and invite["revoked"]:
        base["status"] = "Access revoked"
        base["access_state"] = "revoked"
    else:
        base["status"] = "Not invited"
        base["access_state"] = "not_invited"

    if access_fn and local_today:
        gym = _one(c, "SELECT * FROM gyms WHERE id=?", g)
        mapping = _one(c, "SELECT * FROM gym_integrations WHERE gym_id=?", g)
        person = _one(c, "SELECT * FROM members WHERE id=? AND gym_id=?", mid, g)
        if gym and person:
            gate = evaluate_member_access(
                c, gym, mapping, person, link, req, invite, access_fn, local_today, issue_grant=False
            )
            base["effective"] = {
                "allowed": gate["allowed"],
                "access_status": gate["access_status"],
                "reason_code": gate["reason_code"],
                "message": gate["message"],
                "membership_status": gate["membership_status"],
                "payment_status": gate["payment_status"],
                "outstanding_amount": gate["outstanding_amount"],
                "membership_starts_at": gate["membership_starts_at"],
                "membership_expires_at": gate["membership_expires_at"],
                "grace_period_ends_at": gate["grace_period_ends_at"],
                "linking_status": gate["linking_status"],
                "manual_permission": gate["manual_permission"],
                "gym_entitlement": gate["gym_entitlement"],
                "evaluated_at": gate["evaluated_at"],
            }
    return base


def member_access_dashboard(c, gym, mapping, access_fn, local_today: str, params: dict = None):
    """Build the complete Member App Access dashboard summary cards and member table."""
    params = params or {}
    g = gym["id"]
    pol = gym_policy(c, g)
    members = _rows(
        c,
        """SELECT id,gym_id,name,phone,email,archived,created,member_code,joined_on,notes
        FROM members WHERE gym_id=? ORDER BY name COLLATE NOCASE, id""",
        g,
    )
    links_by_m = {r["member_id"]: r for r in _rows(c, "SELECT * FROM app_account_links WHERE gym_id=?", g)}
    reqs_by_m = {}
    for r in _rows(c, "SELECT * FROM app_access_requests WHERE gym_id=? ORDER BY updated_at DESC", g):
        if r.get("member_id") and r["member_id"] not in reqs_by_m:
            reqs_by_m[r["member_id"]] = r
    invites_by_m = {}
    for r in _rows(c, "SELECT * FROM app_invitations WHERE gym_id=? ORDER BY rowid DESC", g):
        if r["member_id"] not in invites_by_m:
            invites_by_m[r["member_id"]] = r

    terms_by_m = {}
    for t in _rows(
        c,
        """SELECT id,member_id,name,plan_id,start,end,fee,payment_due_date,discount_amount,
        cancelled_at,cancelled_by,cancellation_reason
        FROM terms WHERE gym_id=? ORDER BY start, id""",
        g,
    ):
        terms_by_m.setdefault(t["member_id"], []).append(t)

    paid_by_m = {}
    for p in _rows(
        c,
        """SELECT member_id, term_id, COALESCE(SUM(amount), 0) AS total
        FROM payments WHERE gym_id=? AND reversed_day IS NULL GROUP BY member_id, term_id""",
        g,
    ):
        paid_by_m.setdefault(p["member_id"], {})[p["term_id"]] = int(p["total"] or 0)

    summary = {
        "total_members": 0,
        "active_access": 0,
        "pending_approvals": 0,
        "suspended_members": 0,
        "expired_memberships": 0,
        "payment_overdue": 0,
        "revoked_access": 0,
        "not_linked": 0,
    }

    pending_requests = _rows(
        c,
        "SELECT * FROM app_access_requests WHERE gym_id=? AND status='pending_approval' ORDER BY created_at DESC",
        g,
    )

    all_rows = []
    now_epoch = time.time()
    for m in members:
        mid = m["id"]
        link = links_by_m.get(mid)
        req = reqs_by_m.get(mid)
        invite = invites_by_m.get(mid)
        gate = evaluate_member_access(
            c,
            gym,
            mapping,
            m,
            link,
            req,
            invite,
            access_fn,
            local_today,
            issue_grant=False,
            terms_list=terms_by_m.get(mid, []),
            paid_map=paid_by_m.get(mid, {}),
            pol=pol,
        )
        acc_st = gate["access_status"]
        m_st = gate["membership_status"]
        p_st = gate["payment_status"]

        if not m["archived"]:
            summary["total_members"] += 1
            if gate["allowed"]:
                summary["active_access"] += 1
            if acc_st == "PENDING_APPROVAL":
                summary["pending_approvals"] += 1
            if acc_st in ("SUSPENDED_MANUAL", "SUSPENDED_PAYMENT", "SUSPENDED_MEMBERSHIP"):
                summary["suspended_members"] += 1
            if m_st == "expired":
                summary["expired_memberships"] += 1
            if p_st == "overdue":
                summary["payment_overdue"] += 1
            if acc_st in ("REVOKED_MANUAL", "REVOKED_CANCELLED", "REVOKED_ARCHIVED"):
                summary["revoked_access"] += 1
            if gate["linking_status"] != "linked":
                summary["not_linked"] += 1
        else:
            if acc_st in ("REVOKED_MANUAL", "REVOKED_CANCELLED", "REVOKED_ARCHIVED"):
                summary["revoked_access"] += 1

        all_rows.append(
            {
                "member_id": mid,
                "member_name": m["name"],
                "member_code": m.get("member_code") or "",
                "phone": m.get("phone") or "",
                "email": m.get("email") or "",
                "archived": bool(m["archived"]),
                "plan_name": gate["plan_name"] or "",
                "plan_id": (terms_by_m.get(mid) or [{}])[-1].get("plan_id") or "",
                "start_date": gate["membership_starts_at"],
                "expiry_date": gate["membership_expires_at"],
                "membership_status": m_st,
                "payment_status": p_st,
                "outstanding_amount": gate["outstanding_amount"],
                "app_account_linked": gate["linking_status"] == "linked",
                "linking_status": gate["linking_status"],
                "account_id": link["account_id"] if link else (req["account_id"] if req else None),
                "account_name": (link.get("account_name") if link else "") or (req.get("account_name") if req else ""),
                "account_email": (link.get("account_email") if link else "") or (req.get("account_email") if req else ""),
                "access_status": acc_st,
                "allowed": gate["allowed"],
                "reason_code": gate["reason_code"],
                "restriction_reason": "" if gate["allowed"] and acc_st == "ACTIVE" else gate["message"],
                "manual_permission": gate["manual_permission"],
                "suspended_until": gate["suspended_until"],
                "grace_period_ends_at": gate["grace_period_ends_at"],
                "last_active": link.get("last_verified_at") if link else None,
                "can_resend_invite": bool(
                    invite and not invite["revoked"] and not invite["consumed"] and invite["expires"] > now_epoch and invite.get("request_id")
                ),
            }
        )

    # Account for unlinked pending requests in the pending approvals count
    unlinked_pending = [r for r in pending_requests if not r.get("member_id")]
    summary["pending_approvals"] += len(unlinked_pending)

    # Apply filters
    q = (params.get("q") or "").strip().lower()
    st_filter = (params.get("access_status") or "all").strip()
    m_filter = (params.get("membership_status") or "all").strip()
    p_filter = (params.get("payment_status") or "all").strip()
    link_filter = (params.get("linking_status") or "all").strip()
    plan_filter = (params.get("plan_id") or "").strip()
    include_archived = params.get("include_archived") == "1" or m_filter == "archived" or st_filter == "REVOKED_ARCHIVED"

    filtered = []
    for row in all_rows:
        if row["archived"] and not include_archived:
            continue
        if q:
            hay = f"{row['member_name']} {row['member_code']} {row['phone']} {row['email']} {row['account_name']} {row['account_email']}".lower()
            if q not in hay:
                continue
        if st_filter != "all":
            if st_filter == "SUSPENDED_ANY":
                if row["access_status"] not in ("SUSPENDED_MANUAL", "SUSPENDED_PAYMENT", "SUSPENDED_MEMBERSHIP"):
                    continue
            elif st_filter == "REVOKED_ANY":
                if row["access_status"] not in ("REVOKED_MANUAL", "REVOKED_CANCELLED", "REVOKED_ARCHIVED"):
                    continue
            elif st_filter == "ACTIVE_ANY":
                if not row["allowed"]:
                    continue
            elif row["access_status"] != st_filter:
                continue
        if m_filter != "all" and row["membership_status"] != m_filter:
            continue
        if p_filter != "all" and row["payment_status"] != p_filter:
            continue
        if link_filter != "all":
            if link_filter == "not_linked" and row["linking_status"] == "linked":
                continue
            if link_filter == "linked" and row["linking_status"] != "linked":
                continue
            if link_filter not in ("linked", "not_linked") and row["linking_status"] != link_filter:
                continue
        if plan_filter and row["plan_id"] != plan_filter:
            continue
        filtered.append(row)

    page = max(1, int(params.get("page") or 1))
    page_size = 25
    total = len(filtered)
    pages = max(1, (total + page_size - 1) // page_size)
    page = min(page, pages)
    items = filtered[(page - 1) * page_size : page * page_size]

    audit_history = _rows(
        c,
        """SELECT h.id,h.member_id,m.name AS member_name,m.member_code,h.account_id,h.event,h.actor,
        h.reason,h.previous_state,h.new_state,h.reason_code,h.trigger_event,h.created_at
        FROM app_access_history h
        LEFT JOIN members m ON m.id=h.member_id AND m.gym_id=h.gym_id
        WHERE h.gym_id=? ORDER BY h.created_at DESC, h.rowid DESC LIMIT 50""",
        g,
    )

    return {
        "summary": summary,
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pending_requests": pending_requests,
        "audit_history": audit_history,
    }


def issue_offline_grant(c, workspace_id, gym_id, member_id, account_id, hours: int):
    hours = max(1, min(168, int(hours or 24)))
    issued = int(time.time())
    expires = issued + hours * 3600
    grant_id = _uid()
    key = opengym_bridge.workspace_key(workspace_id)
    if not key:
        raise ValueError("Workspace integration key missing for offline grant")
    payload = f"{grant_id}|{workspace_id}|{gym_id}|{member_id}|{account_id}|{issued}|{expires}"
    sig = hmac.new(key.encode("utf-8"), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    c.execute(
        "UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND account_id=? AND revoked=0",
        (gym_id, account_id),
    )
    c.execute(
        """INSERT INTO offline_access_grants(id,gym_id,member_id,account_id,issued_at,expires_at,revoked,signature)
        VALUES (?,?,?,?,?,?,0,?)""",
        (grant_id, gym_id, member_id, account_id, issued, expires, sig),
    )
    return {
        "id": grant_id,
        "workspace_id": workspace_id,
        "gym_id": gym_id,
        "member_id": member_id,
        "account_id": account_id,
        "issued_at": issued,
        "expires_at": expires,
        "exp": expires,
        "server_now": issued,
        "ttl_seconds": hours * 3600,
        "offline_access_allowed": True,
        "signature": sig,
    }


def week_bounds(local_today: str):
    d = dt.date.fromisoformat(local_today)
    monday = d - dt.timedelta(days=d.weekday())
    sunday = monday + dt.timedelta(days=6)
    return monday.isoformat(), sunday.isoformat()


def leaderboard_view(c, gym_id, member_id, local_today: str):
    pol = gym_policy(c, gym_id)
    if not pol.get("leaderboard_enabled", 1):
        return {"enabled": False, "opted_in": False, "display_name": "", "entries": [], "my_rank": None}

    week_start, week_end = week_bounds(local_today)
    pref = _one(c, "SELECT opted_in,display_name FROM leaderboard_prefs WHERE gym_id=? AND member_id=?", gym_id, member_id)
    opted_in = bool(pref and pref["opted_in"])
    display_name = pref["display_name"] if pref else ""

    rows = _rows(
        c,
        """SELECT lp.member_id, lp.account_id, lp.display_name,
        COUNT(DISTINCT CASE WHEN le.deleted=0 AND le.week_start=? THEN le.workout_date END) AS points,
        COUNT(CASE WHEN le.deleted=0 AND le.week_start=? THEN le.id END) AS workouts
        FROM leaderboard_prefs lp
        JOIN app_account_links al ON al.gym_id=lp.gym_id AND al.member_id=lp.member_id AND al.active=1 AND al.status='enabled'
        JOIN members m ON m.id=lp.member_id AND m.archived=0
        LEFT JOIN leaderboard_events le ON le.gym_id=lp.gym_id AND le.member_id=lp.member_id AND le.week_start=? AND le.deleted=0
        WHERE lp.gym_id=? AND lp.opted_in=1
        GROUP BY lp.member_id, lp.account_id, lp.display_name
        ORDER BY points DESC, workouts DESC, lp.display_name COLLATE NOCASE ASC""",
        week_start,
        week_start,
        week_start,
        gym_id,
    )

    entries = []
    prev_pts = None
    rank = 0
    my_rank = None
    my_points = 0
    for idx, r in enumerate(rows, start=1):
        pts = min(7, int(r["points"] or 0))
        wk_cnt = int(r["workouts"] or 0)
        if prev_pts is None or pts != prev_pts:
            rank = idx
            prev_pts = pts
        is_me = r["member_id"] == member_id
        if is_me:
            my_rank = rank
            my_points = pts
        entries.append(
            {
                "rank": rank,
                "account_id": r["account_id"] or r["member_id"],
                "display_name": r["display_name"] or "Gym Member",
                "points": pts,
                "workouts": wk_cnt,
                "is_me": is_me,
            }
        )

    return {
        "enabled": True,
        "week_start": week_start,
        "week_end": week_end,
        "opted_in": opted_in,
        "display_name": display_name,
        "my_rank": my_rank,
        "my_points": my_points,
        "me": {
            "opted_in": opted_in,
            "display_name": display_name,
            "rank": my_rank,
            "points": my_points,
        },
        "entries": entries,
    }


def leaderboard_ingest(c, gym_id, member_id, account_id, events: list, local_today: str):
    pref = _one(c, "SELECT opted_in FROM leaderboard_prefs WHERE gym_id=? AND member_id=?", gym_id, member_id)
    if not pref or not pref["opted_in"]:
        return {"accepted": 0, "opted_in": False}
    accepted = 0
    ts = _now()
    for ev in events[:500]:
        if not isinstance(ev, dict):
            continue
        wid = str(ev.get("workout_id") or ev.get("event_id") or ev.get("id") or "").strip()[:120]
        wdate = str(ev.get("workout_date") or ev.get("workout_day") or ev.get("day") or ev.get("date") or "").strip()[:10]
        if not wid or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", wdate):
            continue
        if wdate > local_today:
            continue
        wstart, _ = week_bounds(wdate)
        deleted = 1 if ev.get("deleted") else 0
        c.execute(
            """INSERT INTO leaderboard_events(id,gym_id,member_id,account_id,workout_id,workout_date,week_start,deleted,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?)
            ON CONFLICT(gym_id,account_id,workout_id) DO UPDATE SET
            workout_date=excluded.workout_date, week_start=excluded.week_start, deleted=excluded.deleted, updated_at=excluded.updated_at""",
            (_uid(), gym_id, member_id, account_id, wid, wdate, wstart, deleted, ts),
        )
        accepted += 1
    return {"accepted": accepted, "opted_in": True}


def account_links_summary(c, account_id: str, access_fn, zone_fn=None):
    """Return all persistent gym links and pending requests for an openGym account for authoritative reconciliation."""
    if not account_id:
        return {"links": [], "pending_requests": []}
    link_rows = _rows(
        c,
        """SELECT l.*, gi.workspace_id, g.slug, g.timezone
        FROM app_account_links l
        JOIN gyms g ON g.id = l.gym_id
        JOIN gym_integrations gi ON gi.gym_id = l.gym_id
        WHERE l.account_id = ?
        ORDER BY l.linked_at, l.member_id""",
        account_id,
    )
    links = []
    for l in link_rows:
        gym = _one(c, "SELECT * FROM gyms WHERE id=?", l["gym_id"])
        mapping = {"gym_id": l["gym_id"], "workspace_id": l["workspace_id"]}
        person = _one(c, "SELECT * FROM members WHERE id=? AND gym_id=?", l["member_id"], l["gym_id"])
        req = _one(c, "SELECT * FROM app_access_requests WHERE gym_id=? AND account_id=?", l["gym_id"], account_id)
        invite = _one(c, "SELECT * FROM app_invitations WHERE gym_id=? AND member_id=? ORDER BY rowid DESC LIMIT 1", l["gym_id"], l["member_id"])
        local_today = gym_local_today(gym, zone_fn)
        gate = evaluate_member_access(
            c, gym, mapping, person, l, req, invite, access_fn, local_today, issue_grant=False, account_id=account_id
        )
        links.append(
            {
                "workspace_id": l["workspace_id"],
                "gym_id": l["gym_id"],
                "slug": l.get("slug") or "",
                "member_id": l["member_id"],
                "member_code": (person or {}).get("member_code") or "",
                "linked_at": l["linked_at"],
                "status": l.get("status") or ("enabled" if l["active"] else "revoked"),
                "allowed": gate["allowed"],
                "access_status": gate["access_status"],
                "state": gate["state"],
                "reason_code": gate["reason_code"],
                "reason": gate.get("reason") or "",
                "gym": gate.get("gym"),
            }
        )
    req_rows = _rows(
        c,
        """SELECT r.*, gi.workspace_id, g.slug
        FROM app_access_requests r
        JOIN gyms g ON g.id = r.gym_id
        JOIN gym_integrations gi ON gi.gym_id = r.gym_id
        WHERE r.account_id = ? AND r.status = 'pending_approval'""",
        account_id,
    )
    return {"links": links, "pending_requests": req_rows}
