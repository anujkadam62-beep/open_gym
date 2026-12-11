"""Loopveil staff workspace. Google sign-in uses an optional provider library."""
import argparse, base64, csv, datetime as dt, hashlib, hmac, io, ipaddress, json, os, re, secrets, sqlite3, time, threading, uuid
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from contextvars import ContextVar
from html import escape
from decimal import Decimal, InvalidOperation
from contextlib import closing
from migrations import migrate
import mail_delivery
import google_identity
import opengym_bridge
import app_access
import crm_service
import mfa_service
import security_utils

DEMO_MODE = False
DEMO_EMAILS = {"owner@loopveil.demo","desk@loopveil.demo"}
BASE=Path(__file__).resolve().parent
WEB_DIR=Path(os.environ.get("LOOPVEIL_WEB_DIR") or (BASE.parent/"Loopveil_Studio"/"web")).resolve()
DB=Path(os.environ.get("LOOPVEIL_DB") or (BASE/"data"/"loopveil.db")).resolve()
PACKS={"App Only":(900000,125000),"CRM Only":(1000000,150000),"App + CRM":(1500000,200000)}
TZ=dt.timezone(dt.timedelta(hours=5,minutes=30))
DEFAULT_TIMEZONE = "Asia/Kolkata"
GYM_TZ = ContextVar("gym_timezone", default=TZ)
ALLOWED_SQL_TABLES = frozenset({
    "gyms", "users", "sessions", "crm_operators", "crm_sessions", "invites", "members",
    "plans", "terms", "payments", "payment_reversals", "visits", "leads", "contacts",
    "audit", "requests", "import_batches", "imported_records", "app_invitations",
    "app_access_requests", "account_flows", "email_verifications", "pending_accounts",
    "external_identities", "staff_verifications", "google_auth_requests",
    "password_resets", "gym_integrations", "mfa_challenges", "subscription_charges",
    "subscription_payments", "subscriptions",
})
SCOPED_SQL_TABLES = frozenset({
    "members", "plans", "terms", "payments", "invites", "users",
    "app_access_requests", "import_batches", "visits", "contacts",
})
_TABLE_COL_CACHE = {}
SQL_IDENT_RE = re.compile(r"^[a-z][a-z0-9_]{0,63}$")
def zone(name):
    if name == DEFAULT_TIMEZONE:
        return TZ
    require(name=="UTC" or re.fullmatch(r"[A-Za-z][A-Za-z0-9_+/-]+/[A-Za-z0-9_+-]+",name),
            "Enter a valid IANA time zone, such as Asia/Kolkata",400)
    try:
        return ZoneInfo(name)
    except (ZoneInfoNotFoundError, ValueError):
        raise Error("Enter a valid IANA time zone, such as Asia/Kolkata")
def today(): return dt.datetime.now(GYM_TZ.get()).date().isoformat()
def local_date(value):
    return dt.datetime.fromisoformat(value).astimezone(GYM_TZ.get()).date().isoformat() if value else ""
def gym_timezone(c,g):
    record=one(c,"SELECT timezone FROM gyms WHERE id=?",g)
    GYM_TZ.set(zone(record["timezone"]) if record else TZ)
def now(): return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
def add_days(d,n): return (dt.date.fromisoformat(d)+dt.timedelta(days=n)).isoformat()
def uid(): return uuid.uuid4().hex
def password(p):
    return security_utils.hash_password(p)
def checkpw(p,v):
    return security_utils.verify_password(p,v)
def digest(s): return hashlib.sha256(s.encode()).hexdigest()
class Error(Exception):
    def __init__(self,msg,status=400): self.msg=msg; self.status=status
def require(ok,msg="Not permitted",status=403):
    if not ok: raise Error(msg,status)
def txt(d,k,limit=200,required=True):
    value=d.get(k)
    v=str(value).strip() if value is not None else ""
    require((not required or bool(v)) and len(v)<=limit,f"Invalid {k}",400)
    return v
def date(d,k,default=None):
    v=d.get(k,default)
    try: return dt.date.fromisoformat(str(v)).isoformat()
    except (ValueError,TypeError): raise Error(f"Invalid {k}")
def amount(d,k,zero=False):
    try:
        x=Decimal(str(d.get(k,"")))
        require(x.is_finite() and x==x.quantize(Decimal(".01")) and (x>=0 if zero else x>0) and x<=100000000,"Invalid amount",400)
        return int(x*100)
    except (InvalidOperation,ValueError,TypeError): raise Error("Invalid amount")
def integer(d,k,lo=1,hi=3650):
    try: v=int(str(d.get(k,"")))
    except (ValueError,TypeError): raise Error(f"Invalid {k}")
    require(lo<=v<=hi,f"Invalid {k}",400); return v
def phone(s): return re.sub(r"\D","",s)[-15:]
def connect():
    DB.parent.mkdir(parents=True,exist_ok=True)
    security_utils.harden_permissions(DB.parent, is_dir=True)
    c=sqlite3.connect(DB,timeout=15)
    c.row_factory=sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON"); c.execute("PRAGMA busy_timeout=15000")
    if DB.exists():
        security_utils.harden_permissions(DB, is_dir=False)
    return c
def rows(c,sql,*p): return [dict(r) for r in c.execute(sql,p)]
def one(c,sql,*p):
    record=c.execute(sql,p).fetchone()
    return dict(record) if record is not None else None
def _valid_table_cols(c, table, cols, allowed=ALLOWED_SQL_TABLES):
    require(table in allowed and SQL_IDENT_RE.fullmatch(table), "Invalid query table", 400)
    allowed_cols = _TABLE_COL_CACHE.get(table)
    if allowed_cols is None:
        allowed_cols = frozenset(r["name"] for r in c.execute(f"PRAGMA table_info({table})"))
        if allowed_cols:
            _TABLE_COL_CACHE[table] = allowed_cols
    for k in cols:
        require(SQL_IDENT_RE.fullmatch(k) and (not allowed_cols or k in allowed_cols), f"Invalid column {k}", 400)
def insert(c,table,**d):
    require(bool(d), "Empty insert", 400)
    _valid_table_cols(c, table, d.keys())
    c.execute(f"INSERT INTO {table} ({','.join(d)}) VALUES ({','.join('?' for _ in d)})",tuple(d.values()))
def update(c,table,id,**d):
    require(bool(d), "Empty update", 400)
    _valid_table_cols(c, table, d.keys())
    c.execute(f"UPDATE {table} SET "+','.join(k+"=?" for k in d)+" WHERE id=?",(*d.values(),id))
SCHEMA="""
CREATE TABLE IF NOT EXISTS gyms(id TEXT PRIMARY KEY,name TEXT NOT NULL,owner_name TEXT,phone TEXT,email TEXT,location TEXT,accent TEXT DEFAULT '#0762DA',logo TEXT DEFAULT '',pack TEXT NOT NULL,trial_end TEXT,sub_start TEXT,sub_end TEXT,enabled INTEGER DEFAULT 1,created TEXT,setup_fee INTEGER,monthly_fee INTEGER);
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),role TEXT NOT NULL,name TEXT,email TEXT UNIQUE COLLATE NOCASE,pass TEXT,active INTEGER DEFAULT 1,created TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),expires INTEGER);
CREATE TABLE IF NOT EXISTS invites(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),role TEXT,name TEXT,email TEXT,member_id TEXT,token TEXT UNIQUE,expires INTEGER,used INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),name TEXT,phone TEXT,email TEXT,trainer_id TEXT,user_id TEXT UNIQUE,archived INTEGER DEFAULT 0,created TEXT);
CREATE TABLE IF NOT EXISTS plans(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),name TEXT,days INTEGER,fee INTEGER,active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS terms(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),member_id TEXT REFERENCES members(id),plan_id TEXT REFERENCES plans(id),name TEXT,start TEXT,end TEXT,fee INTEGER,created TEXT);
CREATE TABLE IF NOT EXISTS payments(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),term_id TEXT REFERENCES terms(id),member_id TEXT REFERENCES members(id),amount INTEGER,method TEXT,day TEXT,ref TEXT,actor TEXT,created TEXT,reversed_day TEXT,reversal_reason TEXT);
CREATE TABLE IF NOT EXISTS visits(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),member_id TEXT REFERENCES members(id),day TEXT,at TEXT,actor TEXT,reason TEXT);
CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),name TEXT,phone TEXT,source TEXT,stage TEXT,followup TEXT,note TEXT,member_id TEXT,assignee TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS contacts(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),member_id TEXT REFERENCES members(id),day TEXT,outcome TEXT,next_day TEXT,actor TEXT);
CREATE TABLE IF NOT EXISTS templates(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),trainer_id TEXT,name TEXT,version INTEGER,exercises TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS assignments(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),member_id TEXT REFERENCES members(id),template_id TEXT REFERENCES templates(id),name TEXT,exercises TEXT,version INTEGER,created TEXT);
CREATE TABLE IF NOT EXISTS routines(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),member_id TEXT REFERENCES members(id),name TEXT,exercises TEXT,assignment_id TEXT,created TEXT,UNIQUE(member_id,assignment_id));
CREATE TABLE IF NOT EXISTS workouts(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),member_id TEXT REFERENCES members(id),name TEXT,day TEXT,details TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS prefs(member_id TEXT PRIMARY KEY,leaderboard INTEGER DEFAULT 0,display_name TEXT DEFAULT '',workout_time TEXT DEFAULT '',renewal INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS subscription_payments(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),kind TEXT,amount INTEGER,day TEXT,method TEXT,note TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS subscription_charges(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),kind TEXT,amount INTEGER,day TEXT,description TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS subscriptions(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),pack TEXT,start TEXT,end TEXT,fee INTEGER,created TEXT);
CREATE TABLE IF NOT EXISTS prospects(id TEXT PRIMARY KEY,name TEXT,contact TEXT,location TEXT,stage TEXT,followup TEXT,note TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS support(id TEXT PRIMARY KEY,gym_id TEXT REFERENCES gyms(id),subject TEXT,note TEXT,status TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS audit(id TEXT PRIMARY KEY,gym_id TEXT,actor TEXT,action TEXT,record TEXT,created TEXT);
CREATE TABLE IF NOT EXISTS requests(user_id TEXT,req TEXT,action TEXT,result TEXT,PRIMARY KEY(user_id,req));
CREATE INDEX IF NOT EXISTS member_gym ON members(gym_id);
CREATE INDEX IF NOT EXISTS term_member ON terms(member_id,start,end);
CREATE INDEX IF NOT EXISTS visit_member ON visits(member_id,day);
CREATE INDEX IF NOT EXISTS workout_member ON workouts(member_id,day);
"""
def init():
    _TABLE_COL_CACHE.clear()
    with closing(connect()) as c, c:
        c.execute("PRAGMA journal_mode=WAL")
        c.executescript(SCHEMA)
        migrate(c)
    if DB.exists():
        security_utils.harden_permissions(DB, is_dir=False)
        for suffix in ("-wal", "-shm"):
            p = Path(str(DB) + suffix)
            if p.exists():
                security_utils.harden_permissions(p, is_dir=False)
def useradd(c,role,name,email,pw,gym_id=None):
    require(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email) is not None,"Enter a valid email",400)
    require(isinstance(pw,str) and 10<=len(pw)<=200 and pw.strip(),"Password must be between 10 and 200 characters",400)
    require(not security_utils.is_common_password(pw, DEMO_MODE),"Choose a less common password",400)
    require(not one(c,"SELECT id FROM users WHERE email=?",email),"Email already registered",409)
    id=uid()
    c.execute("INSERT INTO users(id,gym_id,role,name,email,pass,created) VALUES(?,?,?,?,?,?,?)",(id,gym_id,role,name,email.lower(),password(pw),now()))
    return id
def memberadd(c,g,name,p,email="",joined_on=None,notes="",photo=""):
    sequence = one(c, """INSERT INTO member_sequences(gym_id, next_number) VALUES (?, 2)
        ON CONFLICT(gym_id) DO UPDATE SET next_number = next_number + 1 RETURNING next_number""", g)
    member_id = uid()
    insert(c,"members",id=member_id,gym_id=g,name=name,phone=p,email=email,created=now(),
           member_code=f"LV{sequence['next_number']-1:04d}",joined_on=joined_on or today(),notes=notes,photo=photo)
    return member_id
def gymadd(c,d):
    id=uid()
    name=txt(d,"name")
    slug=app_access.unique_slug(c,txt(d,"slug",40,False) or name)
    accent=txt(d,"accent",20,False) or "#0762DA"
    insert(c,"gyms",id=id,name=name,slug=slug,owner_name=txt(d,"owner_name",required=False),phone=txt(d,"phone",required=False),email=txt(d,"email",required=False),location=txt(d,"location",required=False),accent=accent,primary_color=accent,pack="Trial",trial_end=add_days(today(),integer(d,"trial_days",1,90)-1),created=now(),setup_fee=0,monthly_fee=0,provisioning_status="Pending")
    app_access.ensure_default_policy(c,id,new_gym=True)
    return id
def scoped(c,table,id,g):
    require(table in SCOPED_SQL_TABLES and SQL_IDENT_RE.fullmatch(table), "Invalid query table", 400)
    r=one(c,f"SELECT * FROM {table} WHERE id=? AND gym_id=?",id,g)
    require(r is not None,"Record not found",404); return r
def member(c,id,g):
    r=scoped(c,"members",id,g)
    require(not r["archived"],"Member archived",409); return r
def member_email(d):
    email=txt(d,"email",200,False)
    require(not email or re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email),"Enter a valid email",400)
    return email
def access(g):
    if not g or not g["enabled"]: return False,False
    day=dt.datetime.now(zone(g.get("timezone",DEFAULT_TIMEZONE))).date().isoformat()
    if g["pack"]=="Trial":
        active=bool(g["trial_end"] and g["trial_end"]>=day)
        return active,active
    active=bool(g["sub_start"] and g["sub_end"] and g["sub_start"] <= day <= g["sub_end"])
    return active and g["pack"] in ("App Only","App + CRM"),active and g["pack"] in ("CRM Only","App + CRM")
def image_value(d,key):
    value = txt(d,key,350000,False)
    if not value:
        return ""
    kind, _, encoded = value.partition(",")
    try:
        raw = base64.b64decode(encoded,validate=True)
    except ValueError:
        raise Error("Invalid image")
    valid = (kind=="data:image/png;base64" and raw.startswith(b"\x89PNG\r\n\x1a\n")
             or kind=="data:image/jpeg;base64" and raw.startswith(b"\xff\xd8\xff")
             or kind=="data:image/webp;base64" and raw[:4]==b"RIFF" and raw[8:12]==b"WEBP")
    require(valid and len(raw)<=250000,"Use a PNG, JPEG or WebP image up to 250 KB",400)
    try:
        security_utils.validate_decoded_image(kind, raw, max_bytes=250000, max_dim=4096, max_pixels=16_000_000)
    except ValueError as exc:
        raise Error(str(exc), 400)
    return value

def policy(c,g):
    return app_access.gym_policy(c,g)

def renewal_anchor(c,member_id):
    return one(c,"SELECT * FROM terms WHERE member_id=? AND start<=? AND (cancelled_at IS NULL OR cancelled_at='') ORDER BY start DESC LIMIT 1",member_id,today())

def resolve_followups(c,g,member_id,start):
    # Only close reminders for a term this renewal actually follows, or when coverage has resumed.
    c.execute("""UPDATE contacts SET resolved_at=? WHERE gym_id=? AND member_id=? AND resolved_at IS NULL
        AND ( (?<=? AND day<=?) OR term_id IN (SELECT id FROM terms WHERE member_id=?
              AND date(end,'+1 day')=?))""",(now(),g,member_id,start,today(),start,member_id,start))

def create_term(c,u,member_id,d,allow_history=False):
    g = u["gym_id"]
    member(c,member_id,g)
    plan = scoped(c,"plans",txt(d,"plan_id"),g)
    require(plan["active"],"Plan archived",400)
    start = date(d,"start",today())
    try:
        end = add_days(start,plan["days"]-1)
    except OverflowError:
        raise Error("Membership end date is out of range")
    current = active_term(c,member_id)
    require(allow_history or not current or start>current["end"],"Early renewal must start after current membership ends",409)
    require(not one(c,"SELECT id FROM terms WHERE member_id=? AND start<=? AND end>=? AND (cancelled_at IS NULL OR cancelled_at='')",member_id,end,start),
            "Membership dates overlap",409)
    due_date = date(d,"payment_due_date",start) if d.get("payment_due_date") not in (None,"") else start
    discount = amount(d,"discount_amount",True) if d.get("discount_amount") not in (None,"") else 0
    pol = policy(c,g)
    link_before = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,member_id)
    gym_row = one(c,"SELECT * FROM gyms WHERE id=?",g)
    was_expired_restricted = False
    was_no_membership_restricted = False
    if link_before and link_before.get("status")=="enabled" and link_before["active"]:
        fin_before = app_access.compute_membership_and_payment(c,g,member_id,today(),pol)
        if fin_before.get("membership_status")=="expired" and (pol.get("auto_restrict_expired") or pol.get("expiry_access_policy") in ("suspend_access","grace_period")):
            was_expired_restricted = True
        elif fin_before.get("membership_status") in ("none","upcoming") and not pol.get("allow_no_membership_access",0):
            was_no_membership_restricted = True
    term = dict(id=uid(),gym_id=g,member_id=member_id,plan_id=plan["id"],name=plan["name"],
                start=start,end=end,fee=amount(d,"fee",True),payment_due_date=due_date,discount_amount=discount,created=now())
    insert(c,"terms",**term)
    if not allow_history or end>=today():
        resolve_followups(c,g,member_id,start)
    schedule_reminders(c,g,member_id)
    if link_before and not allow_history:
        if was_expired_restricted and not pol.get("auto_restore_on_renewal",1):
            c.execute("""UPDATE app_account_links SET active=0, status='suspended', auto_restricted_reason='renewal_manual_restore',
                status_reason='Membership renewed; awaiting manual access restoration', status_changed_by='system', status_changed_at=?
                WHERE gym_id=? AND member_id=? AND status='enabled'""",(now(),g,member_id))
        gate = app_access.recalculate_and_sync_member(c,g,member_id,access,today(),actor=u.get("id","system"),trigger_event="term_created")
        if was_expired_restricted and gate and gate.get("allowed"):
            app_access.record_access_history(c,g,member_id,link_before["account_id"],"auto_restored",u.get("id","system"),"Membership renewed",previous_state="SUSPENDED_MEMBERSHIP",new_state=gate["access_status"],reason_code="RENEWAL_AUTO_RESTORED",trigger_event="term_created")
            app_access.add_member_notification(c,g,member_id,"access_restored","App access restored",f"Your {gym_row['name'] if gym_row else 'gym'} app access is active after renewal.",pol=pol,dedup_key=f"restored:term:{term['id']}")
        elif was_no_membership_restricted and gate and gate.get("allowed"):
            app_access.record_access_history(c,g,member_id,link_before["account_id"],"granted",u.get("id","system"),"Membership activated",previous_state="SUSPENDED_MEMBERSHIP",new_state=gate["access_status"],reason_code="ELIGIBLE",trigger_event="term_created")
            app_access.add_member_notification(c,g,member_id,"access_granted","App access granted",f"Your {gym_row['name'] if gym_row else 'gym'} fitness app access is active.",pol=pol,dedup_key=f"granted:term:{term['id']}")
    return term

def schedule_reminders(c,g,member_id):
    c.execute("UPDATE notification_jobs SET status='cancelled' WHERE gym_id=? AND member_id=? AND status='pending'",(g,member_id))
    member(c,member_id,g)
    rules=policy(c,g)
    if not rules["reminders"]:
        return
    candidates=rows(c,"""SELECT t.id,t.start,t.end FROM terms t WHERE t.member_id=? AND t.gym_id=? AND t.end>=?
        AND (t.cancelled_at IS NULL OR t.cancelled_at='')
        AND NOT EXISTS(SELECT 1 FROM terms n WHERE n.member_id=t.member_id AND n.start=date(t.end,'+1 day') AND (n.cancelled_at IS NULL OR n.cancelled_at=''))
        ORDER BY t.start""",member_id,g,today())
    for term in candidates:
        for offset in rules["reminder_days"]:
            if offset>dt.date.fromisoformat(term["end"]).toordinal()-1:
                continue
            due = add_days(term["end"],-offset)
            if due >= today() and due >= term["start"]:
                c.execute("""INSERT INTO notification_jobs(id,gym_id,member_id,term_id,due_on,status)
                    VALUES (?,?,?,?,?,'pending')
                    ON CONFLICT(term_id,due_on) DO UPDATE SET status='pending' WHERE status='cancelled'""",
                    (uid(),g,member_id,term["id"],due))


def record_payment(c,u,t,d):
    scoped(c,"members",t["member_id"],u["gym_id"])
    require(not t.get("cancelled_at"),"Cannot record payment on a cancelled membership",409)
    am = amount(d,"amount")
    outstanding = term_balance(c,t)
    require(am<=outstanding,"Payment exceeds outstanding balance",409)
    method = txt(d,"method")
    require(method in ("Cash","UPI","Card","Bank"),"Invalid method",400)
    day = date(d,"day",today())
    require(day<=today(),"Payment date cannot be in future",400)
    pol = policy(c,u["gym_id"])
    link_before = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",u["gym_id"],t["member_id"])
    was_payment_restricted = False
    if link_before and link_before.get("status")=="enabled" and link_before["active"]:
        fin_before = app_access.compute_membership_and_payment(c,u["gym_id"],t["member_id"],today(),pol)
        if pol.get("auto_restrict_overdue") and fin_before.get("payment_status")=="overdue":
            was_payment_restricted = True
    payment_id = uid()
    sequence=one(c,"""INSERT INTO receipt_sequences VALUES (?, ?, 2)
        ON CONFLICT(gym_id,year) DO UPDATE SET next_number=next_number+1 RETURNING next_number""",u["gym_id"],day[:4])
    receipt = f"LV-{day[:4]}-{sequence['next_number']-1:06d}"
    insert(c,"payments",id=payment_id,gym_id=u["gym_id"],term_id=t["id"],member_id=t["member_id"],
           amount=am,method=method,day=day,ref=txt(d,"ref",200,False),actor=u["id"],created=now(),
           receipt_no=receipt,prior_paid=t["fee"]-outstanding)
    if link_before:
        if was_payment_restricted and not pol.get("auto_restore_on_payment",1):
            c.execute("""UPDATE app_account_links SET active=0, status='suspended', auto_restricted_reason='payment_manual_restore',
                status_reason='Payment received; awaiting manual access restoration', status_changed_by='system', status_changed_at=?
                WHERE gym_id=? AND member_id=? AND status='enabled'""",(now(),u["gym_id"],t["member_id"]))
        gate = app_access.recalculate_and_sync_member(c,u["gym_id"],t["member_id"],access,today(),actor=u.get("id","system"),trigger_event="payment_recorded")
        if was_payment_restricted and gate and gate.get("allowed"):
            app_access.record_access_history(c,u["gym_id"],t["member_id"],link_before["account_id"],"auto_restored",u.get("id","system"),"Payment cleared overdue balance",previous_state="SUSPENDED_PAYMENT",new_state=gate["access_status"],reason_code="PAYMENT_AUTO_RESTORED",trigger_event="payment_recorded")
            gym_row = one(c,"SELECT name FROM gyms WHERE id=?",u["gym_id"])
            app_access.add_member_notification(c,u["gym_id"],t["member_id"],"access_restored","App access restored",f"Your {gym_row['name'] if gym_row else 'gym'} app access has been restored after payment.",pol=pol,dedup_key=f"restored:payment:{payment_id}")
    return {"id":payment_id,"receipt_no":receipt}

def term_balance(c,term):
    p=one(c,"SELECT COALESCE(SUM(amount),0) AS n FROM payments WHERE term_id=? AND reversed_day IS NULL",term["id"])
    return term["fee"]-p["n"]
def active_term(c,mid):
    return one(c,"SELECT * FROM terms WHERE member_id=? AND start<=? AND end>=? AND (cancelled_at IS NULL OR cancelled_at='') ORDER BY start DESC LIMIT 1",mid,today(),today())
def audit(c,u,a,id=None,g=None):
    insert(c,"audit",id=uid(),gym_id=g if g else u.get("gym_id"),actor=u["id"],action=a,record=id or "",created=now())
def staff_invite_code(c,invite_id):
    key=one(c,"SELECT value FROM installation_secrets WHERE name='staff_invite'")["value"]
    return hmac.new(key,invite_id.encode(),hashlib.sha256).hexdigest()

def invitation(c,g,role,name,email):
    require(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email),"Enter a valid email",400)
    require(not one(c,"SELECT id FROM users WHERE email=?",email),"Email already registered",409)
    invite_id=uid()
    code=staff_invite_code(c,invite_id)
    c.execute("UPDATE invites SET revoked=1 WHERE gym_id=? AND email=? COLLATE NOCASE AND role=? AND used=0",
              (g,email,role))
    insert(c,"invites",id=invite_id,gym_id=g,role=role,name=name,email=email.lower(),
           token=digest(code),expires=int(time.time())+7*86400)
    return {"id":invite_id,"invite":code}
def allowrole(u,*roles): require(u["role"] in roles)
def require_same_gym(u, params=None, body=None):
    for src in (params, body):
        if isinstance(src, dict) and src.get("gym_id") not in (None, ""):
            require(str(src.get("gym_id")) == u["gym_id"], "Gym access denied", 403)
STAFF_ROLES = ("owner", "reception")
STAFF_ACTIONS = {
    "staff_activate","staff_reissue","member_restore","sign_out_all","policies",
    "app_invite","app_resend","app_grant","app_approve","app_reject","app_suspend","app_revoke","app_restore","app_reassign","app_bulk",
    "branding","staff_invite","revoke","member_add","member_edit","member_archive",
    "plan","term","term_cancel","payment","reverse","visit","contact","import_members","import_terms","import_payments",
}
APP_ONLY_OWNER_ACTIONS = {
    "branding","policies","sign_out_all","member_add","member_edit","member_archive","member_restore",
    "app_invite","app_resend","app_grant","app_approve","app_reject","app_suspend","app_revoke","app_restore","app_reassign","app_bulk",
}
def command(c,u,a,d):
    allowrole(u,*STAFF_ROLES)
    require(a in STAFF_ACTIONS,"Action not available in the staff workspace",403)
    role=u["role"]; g=u["gym_id"]; gym=one(c,"SELECT * FROM gyms WHERE id=?",g)
    require(gym,"Gym not found",404)
    app,crm=access(gym)
    if not crm:
        require(app and role=="owner" and a in APP_ONLY_OWNER_ACTIONS,"Gym dashboard not enabled",403)
    result={}
    if a=="branding":
        allowrole(u,"owner"); accent=txt(d,"accent"); require(re.fullmatch(r"#[0-9a-fA-F]{6}",accent),"Invalid colour",400)
        changes={"name":txt(d,"name"),"accent":accent,"primary_color":accent}
        if "slug" in d and txt(d,"slug",40,False):
            changes["slug"]=app_access.unique_slug(c,txt(d,"slug",40),exclude_gym_id=g)
        if "logo" in d:
            changes["logo"]=image_value(d,"logo")
        for field in ("location","phone","email"):
            if field in d:
                changes[field]=txt(d,field,200,False)
        if "timezone" in d:
            changes["timezone"]=txt(d,"timezone",100)
            zone(changes["timezone"])
        update(c,"gyms",g,**changes)
        if "timezone" in changes:
            gym_timezone(c,g)
            for row in rows(c,"SELECT id FROM members WHERE gym_id=? AND archived=0",g):
                schedule_reminders(c,g,row["id"])
        mapping=one(c,"SELECT workspace_id FROM gym_integrations WHERE gym_id=?",g)
        if mapping:
            app_access.provision_gym_workspace(c,g,actor=u["id"])
        result={"id":g}
    elif a=="staff_invite":
        allowrole(u,"owner"); r=txt(d,"role"); require(r=="reception","Invalid role",400)
        require(crm,"Reception requires CRM",403)
        result=invitation(c,g,r,txt(d,"name"),txt(d,"email"))
    elif a=="staff_reissue":
        allowrole(u,"owner")
        previous=scoped(c,"invites",txt(d,"id"),g)
        require(previous["role"]=="reception" and not previous["used"] and not previous["revoked"],"Invitation is unavailable",409)
        result=invitation(c,g,"reception",previous["name"],previous["email"])
    elif a=="sign_out_all":
        c.execute("DELETE FROM sessions WHERE user_id=?",(u["id"],))
        result={"id":u["id"]}
    elif a=="revoke":
        allowrole(u,"owner"); r=scoped(c,"users",txt(d,"id"),g); require(r["role"]=="reception","Cannot revoke owner",403)
        update(c,"users",r["id"],active=0); c.execute("DELETE FROM sessions WHERE user_id=?",(r["id"],))
    elif a=="staff_activate":
        allowrole(u,"owner")
        staff = scoped(c,"users",txt(d,"id"),g)
        require(staff["role"]=="reception","Only front-desk accounts can be reactivated",403)
        update(c,"users",staff["id"],active=1)
    elif a=="policies":
        allowrole(u,"owner")
        cur_pol=policy(c,g)
        plan_id = txt(d,"plan_id",100,False) or None
        if plan_id:
            require(scoped(c,"plans",plan_id,g)["active"],"Select an available plan",400)
        offsets=d.get("reminder_days",cur_pol["reminder_days"])
        require(isinstance(offsets,list) and 1<=len(offsets)<=12
                and all(type(value) is int and 0<=value<=90 for value in offsets),
                "Enter one to twelve reminder intervals between 0 and 90 days",400)
        offsets=sorted(set(offsets),reverse=True)
        allow_desk_invite = bool(d.get("allow_desk_invite", cur_pol.get("allow_desk_invite", 1)))
        allow_desk_ctrl = bool(d.get("allow_desk_access_control", cur_pol.get("allow_desk_access_control", 0)))
        req_approval = bool(d.get("require_owner_approval_on_invite", d.get("require_manual_approval", cur_pol.get("require_owner_approval_on_invite", 0))))
        auto_grant = bool(d.get("auto_grant_eligible", cur_pol.get("auto_grant_eligible", 1)))
        exp_policy = txt(d,"expiry_access_policy",30,False) or cur_pol.get("expiry_access_policy","keep_enabled")
        require(exp_policy in app_access.EXPIRY_POLICIES,"Invalid expiry access policy",400)
        auto_restrict_exp = bool(d.get("auto_restrict_expired", cur_pol.get("auto_restrict_expired", 0)))
        if "auto_restrict_expired" in d and "expiry_access_policy" not in d:
            exp_policy = "grace_period" if auto_restrict_exp else "keep_enabled"
        elif "expiry_access_policy" in d and "auto_restrict_expired" not in d:
            auto_restrict_exp = exp_policy != "keep_enabled"
        auto_restrict_overdue = bool(d.get("auto_restrict_overdue", cur_pol.get("auto_restrict_overdue", 0)))
        grace_days = integer(d,"expiry_grace_days",0,90) if "expiry_grace_days" in d else int(cur_pol.get("expiry_grace_days",0))
        pay_grace_days = integer(d,"payment_grace_days",0,90) if "payment_grace_days" in d else int(cur_pol.get("payment_grace_days",3))
        allow_partial = bool(d.get("allow_partial_payment", cur_pol.get("allow_partial_payment", 1)))
        auto_restore_ren = bool(d.get("auto_restore_on_renewal", cur_pol.get("auto_restore_on_renewal", 1)))
        auto_restore_pay = bool(d.get("auto_restore_on_payment", cur_pol.get("auto_restore_on_payment", 1)))
        off_enabled = bool(d.get("offline_access_enabled", cur_pol.get("offline_access_enabled", 1)))
        inv_days = integer(d,"invite_expiry_days",1,30) if "invite_expiry_days" in d else int(cur_pol.get("invite_expiry_days",7))
        off_hours = integer(d,"offline_grant_hours",1,168) if "offline_grant_hours" in d else int(cur_pol.get("offline_grant_hours",24))
        notif_on = bool(d.get("member_access_notifications", cur_pol.get("member_access_notifications", 1)))
        notif_prefs = app_access._parse_notification_prefs(d.get("notification_prefs", cur_pol.get("notification_prefs")))
        lb_on = bool(d.get("leaderboard_enabled", cur_pol.get("leaderboard_enabled", 1)))
        allow_no_mem = bool(d.get("allow_no_membership_access", cur_pol.get("allow_no_membership_access", 0)))
        c.execute("""INSERT INTO gym_policies(gym_id,plan_id,desk_override,reminders,reminder_days,
            allow_desk_invite,allow_desk_access_control,require_owner_approval_on_invite,
            expiry_access_policy,expiry_grace_days,invite_expiry_days,offline_grant_hours,leaderboard_enabled,
            auto_grant_eligible,auto_restrict_expired,auto_restrict_overdue,payment_grace_days,
            allow_partial_payment,auto_restore_on_renewal,auto_restore_on_payment,
            offline_access_enabled,member_access_notifications,notification_prefs,allow_no_membership_access)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(gym_id) DO UPDATE SET plan_id=excluded.plan_id,
            desk_override=excluded.desk_override,reminders=excluded.reminders,reminder_days=excluded.reminder_days,
            allow_desk_invite=excluded.allow_desk_invite,allow_desk_access_control=excluded.allow_desk_access_control,
            require_owner_approval_on_invite=excluded.require_owner_approval_on_invite,
            expiry_access_policy=excluded.expiry_access_policy,expiry_grace_days=excluded.expiry_grace_days,
            invite_expiry_days=excluded.invite_expiry_days,offline_grant_hours=excluded.offline_grant_hours,
            leaderboard_enabled=excluded.leaderboard_enabled,
            auto_grant_eligible=excluded.auto_grant_eligible,auto_restrict_expired=excluded.auto_restrict_expired,
            auto_restrict_overdue=excluded.auto_restrict_overdue,payment_grace_days=excluded.payment_grace_days,
            allow_partial_payment=excluded.allow_partial_payment,auto_restore_on_renewal=excluded.auto_restore_on_renewal,
            auto_restore_on_payment=excluded.auto_restore_on_payment,offline_access_enabled=excluded.offline_access_enabled,
            member_access_notifications=excluded.member_access_notifications,notification_prefs=excluded.notification_prefs,
            allow_no_membership_access=excluded.allow_no_membership_access""",
            (g,plan_id,d.get("desk_override") is True,d.get("reminders") is True,json.dumps(offsets),
             allow_desk_invite,allow_desk_ctrl,req_approval,exp_policy,grace_days,inv_days,off_hours,lb_on,
             auto_grant,auto_restrict_exp,auto_restrict_overdue,pay_grace_days,
             allow_partial,auto_restore_ren,auto_restore_pay,off_enabled,notif_on,json.dumps(notif_prefs),allow_no_mem))
        result={"id":g}
        for row in rows(c,"SELECT id FROM members WHERE gym_id=? AND archived=0",g):
            schedule_reminders(c,g,row["id"])
        app_access.recalculate_gym_members(c,g,access,today(),actor=u["id"],trigger_event="policies_updated")
    elif a in ("app_grant","app_resend","app_approve","app_reject","app_suspend","app_revoke","app_restore","app_reassign","app_bulk"):
        pol = policy(c,g)
        if a=="app_resend":
            require(role=="owner" or pol.get("allow_desk_invite",1),"Front-desk staff cannot resend app invitations",403)
        elif a=="app_bulk":
            ba = txt(d,"bulk_action",30)
            if ba=="invite":
                require(role=="owner" or pol.get("allow_desk_invite",1),"Front-desk staff cannot generate app invitations",403)
            else:
                require(role=="owner" or pol.get("allow_desk_access_control"),"Only the gym owner can perform bulk access operations",403)
        elif a in ("app_grant","app_approve","app_reject","app_suspend","app_revoke","app_restore","app_reassign"):
            require(role=="owner" or pol.get("allow_desk_access_control"),"Only the gym owner can perform this access action",403)
        require(app or a in ("app_revoke","app_suspend","app_reject","app_bulk"),"App access requires an active app package",403)
        reason = txt(d,"reason",300,False)
        if a=="app_suspend":
            require(bool(reason),"Suspension reason is required",400)
        if a in ("app_revoke","app_reject") and d.get("require_reason") is True:
            require(bool(reason),"Reason is required",400)
        if a=="app_resend":
            require(app,"App access requires an active app package",403)
            mapping = one(c,"SELECT workspace_id FROM gym_integrations WHERE gym_id=?",g)
            require(mapping and opengym_bridge.settings(mapping["workspace_id"]),"openGym is not configured for this gym",503)
            r = member(c,txt(d,"id"),g)
            existing_link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
            require(not existing_link or existing_link.get("status") not in ("revoked","suspended"),
                    "Member access is suspended or revoked. Restore access or disconnect the account first.",409)
            cur_st = app_status(c,g,r["id"])
            require(not cur_st.get("linked"),"Member is already connected",409)
            require(role=="owner" or pol.get("allow_desk_access_control") or cur_st.get("access_state") not in ("revoked","suspended"),
                    "Member access was restricted by the gym owner; reception cannot bypass via invitation.",403)
            inv = one(c,"SELECT * FROM app_invitations WHERE gym_id=? AND member_id=? AND revoked=0 AND consumed=0 AND expires>? ORDER BY rowid DESC LIMIT 1",g,r["id"],time.time())
            if inv and inv.get("request_id"):
                tok = opengym_bridge.invite_token(mapping["workspace_id"],g,inv.get("created_by") or u["id"],inv["request_id"])
                app_access.record_access_history(c,g,r["id"],"","invitation_resent",u["id"],reason or "Invitation resent",{"invitation_id":inv.get("id") or ""})
                result={"app_invite_url":opengym_bridge.invite_url(mapping["workspace_id"],tok),"expires":inv["expires"],"verification_mode":inv.get("verification_mode") or "auto","resent":True}
            else:
                result=app_invite(c,u,uid(),{"id":r["id"]},False)
        elif a=="app_grant":
            r = member(c,txt(d,"id"),g)
            link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
            if link and link["account_id"]:
                ts_now = now()
                prev_st = link.get("last_access_status") or link.get("status") or "revoked"
                c.execute("""UPDATE app_account_links SET active=1, status='enabled', approval_method='manual_grant',
                    approved_by=?, approved_at=?, suspended_until='', auto_restricted_reason='', status_reason='',
                    restriction_reason='', access_reason_code='ELIGIBLE', access_granted_at=COALESCE(access_granted_at, ?),
                    status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?""",
                    (u["id"],ts_now,ts_now,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
                app_access.record_access_history(c,g,r["id"],link["account_id"],"granted",u["id"],reason or "Access granted",previous_state=prev_st,new_state="ACTIVE",reason_code="MANUAL_GRANT",trigger_event="app_grant")
                app_access.add_member_notification(c,g,r["id"],"access_granted","App access granted",f"Your {gym['name']} fitness app access has been granted.",pol=pol)
                schedule_reminders(c,g,r["id"])
                app_access.recalculate_and_sync_member(c,g,r["id"],access,today(),actor=u["id"],trigger_event="app_grant")
                result={"id":r["id"]}
            else:
                req_row = one(c,"SELECT * FROM app_access_requests WHERE gym_id=? AND member_id=? AND status='pending_approval' ORDER BY updated_at DESC LIMIT 1",g,r["id"])
                if req_row:
                    result=command(c,u,"app_approve",{"request_id":req_row["id"],"member_id":r["id"],"reason":reason or "Access granted"})
                else:
                    result=app_invite(c,u,uid(),{"id":r["id"]},False)
        elif a=="app_approve":
            req_id = txt(d,"request_id",100,False)
            if req_id:
                req_row = scoped(c,"app_access_requests",req_id,g)
                require(req_row["status"]=="pending_approval","Request is not pending approval",409)
                mid = txt(d,"member_id",100,False)
                if mid:
                    person = member(c,mid,g)
                else:
                    person_name = txt(d,"name",120,False) or req_row["account_name"] or "App Member"
                    person_phone = txt(d,"phone",40,False) or req_row["phone"] or "0000000000"
                    require(len(phone(person_phone))>=7,"Enter a valid phone number to register member",400)
                    mid = memberadd(c,g,person_name,person_phone,req_row["account_email"],today(),"","")
                    person = scoped(c,"members",mid,g)
                existing = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND account_id=?",g,req_row["account_id"])
                require(not existing or existing["member_id"]==person["id"],"Account already linked to another member",409)
                ts_now = now()
                c.execute("""INSERT INTO app_account_links(member_id,gym_id,account_id,active,linked_at,status,approval_method,
                    approved_by,approved_at,status_reason,suspended_until,auto_restricted_reason,status_changed_by,status_changed_at,
                    account_name,account_email,account_email_verified,access_reason_code,restriction_reason,access_granted_at,updated_by,created_at,updated_at)
                    VALUES (?,?,?,1,?,'enabled','manual_approval',?,?,?,'','',?,?,?,?,?,'ELIGIBLE','',?,?,?,?)
                    ON CONFLICT(member_id) DO UPDATE SET account_id=excluded.account_id, active=1, status='enabled',
                    approval_method='manual_approval', approved_by=excluded.approved_by, approved_at=excluded.approved_at,
                    status_reason='', suspended_until='', auto_restricted_reason='', restriction_reason='', access_reason_code='ELIGIBLE',
                    access_granted_at=COALESCE(app_account_links.access_granted_at, excluded.access_granted_at),
                    status_changed_by=excluded.status_changed_by, status_changed_at=excluded.status_changed_at,
                    updated_by=excluded.updated_by, updated_at=excluded.updated_at,
                    account_name=excluded.account_name, account_email=excluded.account_email, account_email_verified=excluded.account_email_verified""",
                    (person["id"],g,req_row["account_id"],ts_now,u["id"],ts_now,"",u["id"],ts_now,
                     req_row["account_name"],req_row["account_email"],req_row["account_email_verified"],ts_now,u["id"],ts_now,ts_now))
                c.execute("UPDATE app_access_requests SET status='approved', member_id=?, reviewed_by=?, reviewed_at=?, updated_at=? WHERE id=?",
                          (person["id"],u["id"],ts_now,ts_now,req_row["id"]))
                app_access.record_access_history(c,g,person["id"],req_row["account_id"],"approved",u["id"],reason or "Access request approved",previous_state="PENDING_APPROVAL",new_state="ACTIVE",reason_code="REQUEST_APPROVED",trigger_event="app_approve")
                app_access.add_member_notification(c,g,person["id"],"access_approved","Access approved",f"Your access request for {gym['name']} has been approved.",pol=pol)
                schedule_reminders(c,g,person["id"])
                app_access.recalculate_and_sync_member(c,g,person["id"],access,today(),actor=u["id"],trigger_event="app_approve")
                result={"id":person["id"]}
            else:
                r = member(c,txt(d,"id"),g)
                link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
                require(link,"No pending app link for this member",404)
                ts_now = now()
                c.execute("""UPDATE app_account_links SET active=1, status='enabled', approval_method='manual_approval',
                    approved_by=?, approved_at=?, status_reason='', suspended_until='', auto_restricted_reason='',
                    restriction_reason='', access_reason_code='ELIGIBLE', access_granted_at=COALESCE(access_granted_at, ?),
                    status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?""",
                    (u["id"],ts_now,ts_now,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
                app_access.record_access_history(c,g,r["id"],link["account_id"],"approved",u["id"],reason or "Approved by gym owner",previous_state="PENDING_APPROVAL",new_state="ACTIVE",reason_code="REQUEST_APPROVED",trigger_event="app_approve")
                app_access.add_member_notification(c,g,r["id"],"access_approved","Access approved",f"Your {gym['name']} app access has been approved.",pol=pol)
                schedule_reminders(c,g,r["id"])
                app_access.recalculate_and_sync_member(c,g,r["id"],access,today(),actor=u["id"],trigger_event="app_approve")
                result={"id":r["id"]}
        elif a=="app_reject":
            req_id = txt(d,"request_id",100,False)
            ts_now = now()
            if req_id:
                req_row = scoped(c,"app_access_requests",req_id,g)
                rej_msg = reason or "Request declined by gym"
                c.execute("UPDATE app_access_requests SET status='rejected', reviewed_by=?, reviewed_at=?, rejection_reason=?, updated_at=? WHERE id=?",
                          (u["id"],ts_now,rej_msg,ts_now,req_row["id"]))
                app_access.record_access_history(c,g,req_row.get("member_id"),req_row["account_id"],"rejected",u["id"],rej_msg,previous_state="PENDING_APPROVAL",new_state="REJECTED",reason_code="REQUEST_REJECTED",trigger_event="app_reject")
                if req_row.get("member_id"):
                    app_access.add_member_notification(c,g,req_row["member_id"],"access_rejected","Access request declined",f"Your access request for {gym['name']} was declined.",pol=pol)
                result={"id":req_row["id"]}
            else:
                r = scoped(c,"members",txt(d,"id"),g)
                link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
                rej_msg = reason or "Rejected by gym"
                if link:
                    prev_st = link.get("last_access_status") or link.get("status") or "pending_approval"
                    c.execute("UPDATE app_account_links SET active=0, status='rejected', status_reason=?, restriction_reason=?, access_reason_code='ACCESS_REJECTED', suspended_until='', status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?",
                              (rej_msg,rej_msg,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
                    app_access.record_access_history(c,g,r["id"],link["account_id"],"rejected",u["id"],rej_msg,previous_state=prev_st,new_state="REJECTED",reason_code="ACCESS_REJECTED",trigger_event="app_reject")
                    app_access.recalculate_and_sync_member(c,g,r["id"],access,today(),actor=u["id"],trigger_event="app_reject")
                c.execute("UPDATE app_access_requests SET status='rejected', reviewed_by=?, reviewed_at=?, rejection_reason=?, updated_at=? WHERE gym_id=? AND member_id=? AND status='pending_approval'",
                          (u["id"],ts_now,rej_msg,ts_now,g,r["id"]))
                app_access.add_member_notification(c,g,r["id"],"access_rejected","Access request declined",f"Your access request for {gym['name']} was declined.",pol=pol)
                result={"id":r["id"]}
        elif a=="app_suspend":
            r = scoped(c,"members",txt(d,"id"),g)
            link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
            require(link,"Member is not linked to an app account",404)
            sus_until = ""
            if d.get("suspended_until") not in (None,""):
                sus_until = date(d,"suspended_until")
                require(sus_until >= today(),"Suspension end date cannot be in the past",400)
            ts_now = now()
            prev_st = link.get("last_access_status") or link.get("status") or "ACTIVE"
            c.execute("UPDATE app_account_links SET active=0, status='suspended', status_reason=?, restriction_reason=?, access_reason_code='MANUAL_SUSPENSION', access_suspended_at=?, suspended_until=?, auto_restricted_reason='', status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?",
                      (reason,reason,ts_now,sus_until,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
            c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=?",(g,r["id"]))
            app_access.record_access_history(c,g,r["id"],link["account_id"],"suspended",u["id"],reason,{"suspended_until":sus_until} if sus_until else None,previous_state=prev_st,new_state="SUSPENDED_MANUAL",reason_code="MANUAL_SUSPENSION",trigger_event="app_suspend")
            app_access.add_member_notification(c,g,r["id"],"access_suspended","Access suspended",f"Your {gym['name']} app access has been temporarily suspended.",pol=pol)
            app_access.recalculate_and_sync_member(c,g,r["id"],access,today(),actor=u["id"],trigger_event="app_suspend")
            result={"id":r["id"]}
        elif a=="app_revoke":
            r = scoped(c,"members",txt(d,"id"),g)
            link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
            ts_now = now()
            rev_msg = reason or "Revoked by gym"
            prev_st = (link.get("last_access_status") or link.get("status") or "ACTIVE") if link else "INVITED"
            c.execute("UPDATE app_account_links SET active=0, status='revoked', status_reason=?, restriction_reason=?, access_reason_code='MANUAL_REVOCATION', access_revoked_at=?, suspended_until='', auto_restricted_reason='', status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?",
                      (rev_msg,rev_msg,ts_now,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
            c.execute("UPDATE app_invitations SET revoked=1, revoked_by=?, revoked_at=? WHERE gym_id=? AND member_id=? AND revoked=0",(u["id"],ts_now,g,r["id"]))
            c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=?",(g,r["id"]))
            c.execute("UPDATE notification_jobs SET status='cancelled', updated_at=? WHERE gym_id=? AND member_id=? AND status='pending'",(ts_now,g,r["id"]))
            app_access.record_access_history(c,g,r["id"],link["account_id"] if link else "","revoked",u["id"],rev_msg,previous_state=prev_st,new_state="REVOKED_MANUAL",reason_code="MANUAL_REVOCATION",trigger_event="app_revoke")
            app_access.add_member_notification(c,g,r["id"],"access_revoked","Access revoked",f"Your {gym['name']} app access has been revoked.",pol=pol)
            if link:
                app_access.recalculate_and_sync_member(c,g,r["id"],access,today(),actor=u["id"],trigger_event="app_revoke")
            result={"id":r["id"]}
        elif a=="app_restore":
            r = member(c,txt(d,"id"),g)
            link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
            require(link and link["account_id"],"Member has no linked account to restore. Send an invitation instead.",409)
            ts_now = now()
            prev_st = link.get("last_access_status") or link.get("status") or "revoked"
            c.execute("""UPDATE app_account_links SET active=1, status='enabled', approval_method='restored',
                approved_by=?, approved_at=?, status_reason='', restriction_reason='', access_reason_code='ELIGIBLE',
                access_restored_at=?, suspended_until='', auto_restricted_reason='', status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?""",
                (u["id"],ts_now,ts_now,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
            app_access.record_access_history(c,g,r["id"],link["account_id"],"restored",u["id"],reason or "Access restored",previous_state=prev_st,new_state="ACTIVE",reason_code="MANUAL_RESTORE",trigger_event="app_restore")
            app_access.add_member_notification(c,g,r["id"],"access_restored","Access restored",f"Your {gym['name']} app access has been restored.",pol=pol)
            schedule_reminders(c,g,r["id"])
            gate = app_access.recalculate_and_sync_member(c,g,r["id"],access,today(),actor=u["id"],trigger_event="app_restore")
            result={"id":r["id"],"allowed":bool(gate and gate.get("allowed")),"access_status":gate.get("access_status") if gate else "ACTIVE"}
        elif a=="app_reassign":
            r = member(c,txt(d,"id"),g)
            old_link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
            prev_st = (old_link.get("last_access_status") or old_link.get("status") or "linked") if old_link else "unlinked"
            if old_link:
                app_access.sync_member_to_opengym(c,g,old_link["account_id"],False,gate={"access_status":"NOT_INVITED","state":"revoked","reason_code":"ACCOUNT_DISCONNECTED","reason":reason or "Account link disconnected"})
                c.execute("DELETE FROM app_account_links WHERE gym_id=? AND member_id=?",(g,r["id"]))
                c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=?",(g,r["id"]))
            c.execute("UPDATE app_invitations SET revoked=1, revoked_by=?, revoked_at=? WHERE gym_id=? AND member_id=? AND consumed=0",(u["id"],now(),g,r["id"]))
            app_access.record_access_history(c,g,r["id"],old_link["account_id"] if old_link else "","reassigned",u["id"],reason or "Account link disconnected for reassignment",previous_state=prev_st,new_state="NOT_INVITED",reason_code="ACCOUNT_DISCONNECTED",trigger_event="app_reassign")
            result={"id":r["id"]}
        elif a=="app_bulk":
            ba = txt(d,"bulk_action",30)
            require(ba in ("invite","approve","suspend","revoke","restore"),"Invalid bulk action",400)
            mids = d.get("member_ids")
            require(isinstance(mids,list) and 1<=len(mids)<=200 and all(isinstance(x,str) and x for x in mids),"Select between 1 and 200 members",400)
            if ba in ("suspend","revoke"):
                require(bool(reason),"Reason is required for bulk suspend or revoke",400)
            updated=0; skipped=[]
            for mid in dict.fromkeys(mids):
                try:
                    c.execute("SAVEPOINT bulk_item")
                    if ba=="invite":
                        app_invite(c,u,uid(),{"id":mid},False)
                    else:
                        sub_d={"id":mid,"reason":reason,"require_reason":True}
                        if ba=="suspend" and d.get("suspended_until"):
                            sub_d["suspended_until"]=d["suspended_until"]
                        command(c,u,f"app_{ba}",sub_d)
                    c.execute("RELEASE bulk_item")
                    updated+=1
                except Error as err:
                    c.execute("ROLLBACK TO bulk_item")
                    c.execute("RELEASE bulk_item")
                    skipped.append({"member_id":mid,"error":err.msg})
            result={"bulk_action":ba,"updated":updated,"skipped":skipped}
    elif a=="member_add":
        allowrole(u,"owner","reception"); require(crm or (app and role=="owner"),"CRM required",403)
        p=txt(d,"phone"); require(len(phone(p))>=7,"Invalid phone",400)
        dup=any(phone(r["phone"])==phone(p) for r in rows(c,"SELECT phone FROM members WHERE gym_id=?",g))
        require(not dup or d.get("confirm_shared") is True,"Shared phone detected. Confirm shared number explicitly.",409)
        joined = date(d,"joined_on",today())
        member_id = memberadd(c,g,txt(d,"name"),p,member_email(d),joined,
                              txt(d,"notes",2000,False),image_value(d,"photo"))
        result={"id":member_id}
        if d.get("plan_id"):
            require(crm,"Membership plans require CRM",403)
            term = create_term(c,u,member_id,d)
            result["term_id"]=term["id"]
            if d.get("initial_amount") not in ("",None):
                initial = amount(d,"initial_amount",True)
                if initial:
                    payment = record_payment(c,u,term,{"amount":d["initial_amount"],"method":d.get("method","")})
                    audit(c,u,"payment",payment["id"],g)
                    result["receipt_no"]=payment["receipt_no"]
        else:
            require(d.get("initial_amount") in ("",None),"Select a plan to record an initial payment",400)
    elif a=="member_edit":
        allowrole(u,"owner","reception"); r=member(c,txt(d,"id"),g)
        p=txt(d,"phone"); require(len(phone(p))>=7,"Invalid phone",400)
        dup=any(phone(q["phone"])==phone(p) for q in rows(c,"SELECT phone FROM members WHERE gym_id=? AND id<>?",g,r["id"]))
        require(not dup or d.get("confirm_shared") is True,"Shared phone detected",409)
        changes=dict(name=txt(d,"name"),phone=p,email=member_email(d))
        if "joined_on" in d: changes["joined_on"]=date(d,"joined_on")
        if "notes" in d: changes["notes"]=txt(d,"notes",2000,False)
        if "photo" in d: changes["photo"]=image_value(d,"photo")
        update(c,"members",r["id"],**changes)
    elif a=="member_archive":
        allowrole(u,"owner"); r=member(c,txt(d,"id"),g); update(c,"members",r["id"],archived=1)
        if r["user_id"]: update(c,"users",r["user_id"],active=0); c.execute("DELETE FROM sessions WHERE user_id=?",(r["user_id"],))
        old_link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,r["id"])
        ts_now = now()
        c.execute("UPDATE app_account_links SET active=0, status='revoked', status_reason='Member archived', restriction_reason='Member archived', access_reason_code='MEMBER_ARCHIVED', access_revoked_at=?, status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?",(ts_now,u["id"],ts_now,u["id"],ts_now,g,r["id"]))
        c.execute("UPDATE app_invitations SET revoked=1, revoked_by=?, revoked_at=? WHERE gym_id=? AND member_id=?",(u["id"],ts_now,g,r["id"]))
        c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=?",(g,r["id"]))
        c.execute("UPDATE notification_jobs SET status='cancelled', updated_at=? WHERE gym_id=? AND member_id=? AND status='pending'",(ts_now,g,r["id"]))
        c.execute("UPDATE contacts SET resolved_at=? WHERE gym_id=? AND member_id=? AND resolved_at IS NULL",(ts_now,g,r["id"]))
        if old_link:
            prev_st = old_link.get("last_access_status") or old_link.get("status") or "ACTIVE"
            app_access.record_access_history(c,g,r["id"],old_link["account_id"],"revoked",u["id"],"Member archived",previous_state=prev_st,new_state="REVOKED_ARCHIVED",reason_code="MEMBER_ARCHIVED",trigger_event="member_archive")
            app_access.sync_member_to_opengym(c,g,old_link["account_id"],False,gate={"access_status":"REVOKED_ARCHIVED","state":"revoked","reason_code":"MEMBER_ARCHIVED","reason":"Member archived"})
    elif a=="member_restore":
        allowrole(u,"owner")
        r=scoped(c,"members",txt(d,"id"),g)
        require(r["archived"],"Member is already active",409)
        update(c,"members",r["id"],archived=0)
        schedule_reminders(c,g,r["id"])
    elif a=="plan":
        allowrole(u,"owner"); v=dict(name=txt(d,"name"),days=integer(d,"days"),fee=amount(d,"fee",True),active=integer(d,"active",0,1))
        if d.get("id"): scoped(c,"plans",d["id"],g); update(c,"plans",d["id"],**v)
        else:
            result={"id":uid()}
            insert(c,"plans",id=result["id"],gym_id=g,**v)
    elif a=="term":
        term = create_term(c,u,txt(d,"member_id"),d)
        result={"id":term["id"],"end":term["end"]}
    elif a=="term_cancel":
        pol = policy(c,g)
        require(role=="owner" or pol.get("allow_desk_access_control"),"Only the gym owner can cancel a membership",403)
        term = scoped(c,"terms",txt(d,"term_id"),g)
        require(not term.get("cancelled_at"),"Membership is already cancelled",409)
        reason = txt(d,"reason",300)
        ts = now()
        c.execute("UPDATE terms SET cancelled_at=?, cancelled_by=?, cancellation_reason=? WHERE id=? AND gym_id=?",
                  (ts,u["id"],reason,term["id"],g))
        mid = term["member_id"]
        remaining = one(c,"SELECT id FROM terms WHERE gym_id=? AND member_id=? AND (cancelled_at IS NULL OR cancelled_at='') AND end>=?",g,mid,today())
        if not remaining:
            c.execute("UPDATE app_invitations SET revoked=1, revoked_by=?, revoked_at=? WHERE gym_id=? AND member_id=? AND revoked=0",(u["id"],ts,g,mid))
            c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=?",(g,mid))
            c.execute("UPDATE notification_jobs SET status='cancelled', updated_at=? WHERE gym_id=? AND member_id=? AND status='pending'",(ts,g,mid))
            link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,mid)
            if link:
                prev_st = link.get("last_access_status") or link.get("status") or "ACTIVE"
                cancel_msg = f"Membership cancelled: {reason}"
                c.execute("UPDATE app_account_links SET active=0, status='revoked', status_reason=?, restriction_reason=?, access_reason_code='MEMBERSHIP_CANCELLED', access_revoked_at=?, suspended_until='', status_changed_by=?, status_changed_at=?, updated_by=?, updated_at=? WHERE gym_id=? AND member_id=?",
                          (cancel_msg,cancel_msg,ts,u["id"],ts,u["id"],ts,g,mid))
                app_access.record_access_history(c,g,mid,link["account_id"],"membership_cancelled",u["id"],reason,previous_state=prev_st,new_state="REVOKED_CANCELLED",reason_code="MEMBERSHIP_CANCELLED",trigger_event="term_cancel")
                app_access.add_member_notification(c,g,mid,"access_revoked","Membership cancelled",f"Your membership with {gym['name']} has been cancelled.",pol=pol)
                app_access.recalculate_and_sync_member(c,g,mid,access,today(),actor=u["id"],trigger_event="term_cancel")
        result={"id":term["id"],"member_id":mid}
    elif a=="payment":
        result = record_payment(c,u,scoped(c,"terms",txt(d,"term_id"),g),d)
    elif a=="reverse":
        allowrole(u,"owner")
        p = scoped(c,"payments",txt(d,"id"),g)
        require(not p["reversed_day"],"Already reversed",409)
        reason = txt(d,"reason",300)
        update(c,"payments",p["id"],reversed_day=today(),reversal_reason=reason)
        insert(c,"payment_reversals",payment_id=p["id"],gym_id=g,actor=u["id"],reversed_at=now(),reason=reason)
        app_access.recalculate_and_sync_member(c,g,p["member_id"],access,today(),actor=u["id"],trigger_event="payment_reversed")
        result={"id":p["id"]}
    elif a=="visit":
        allowrole(u,"owner","reception"); r=member(c,txt(d,"member_id"),g); reason=txt(d,"reason",300,False)
        require(active_term(c,r["id"]) or ((role=="owner" or policy(c,g)["desk_override"]) and reason),"Expired or missing membership requires an authorized override and a reason",409)
        # One daily check-in in this pilot; retry-safe.
        require(not one(c,"SELECT id FROM visits WHERE member_id=? AND day=?",r["id"],today()),"Member already checked in today",409)
        result={"id":uid()}
        insert(c,"visits",id=result["id"],gym_id=g,member_id=r["id"],day=today(),at=now(),actor=u["id"],reason=reason)
    elif a=="contact":
        r=member(c,txt(d,"member_id"),g)
        when=date(d,"next_day",today())
        require(when>=today(),"Follow-up cannot be in the past",400)
        term=renewal_anchor(c,r["id"])
        identifier=uid()
        c.execute("UPDATE contacts SET resolved_at=? WHERE gym_id=? AND member_id=? AND resolved_at IS NULL",
                  (now(),g,r["id"]))
        insert(c,"contacts",id=identifier,gym_id=g,member_id=r["id"],day=today(),
               outcome=txt(d,"outcome",300),next_day=when,actor=u["id"],term_id=term["id"] if term else None)
        result={"id":identifier}
    elif a=="import_members":
        allowrole(u,"owner"); raw=txt(d,"csv",500000).lstrip("\ufeff")
        reader=csv.DictReader(io.StringIO(raw))
        if reader.fieldnames:
            reader.fieldnames=[name.strip().lower().replace(" ","_") for name in reader.fieldnames]
            require(len(set(reader.fieldnames))==len(reader.fieldnames),"Duplicate CSV column",400)
        require(reader.fieldnames and {"name","phone"}<=set(reader.fieldnames),"CSV needs name,phone columns",400)
        seen={phone(r["phone"]) for r in rows(c,"SELECT phone FROM members WHERE gym_id=?",g)}; accepted=[]; rejected=[]
        for i,r in enumerate(reader,2):
            require(i<=5001,"Max 5000 rows",400)
            if None in r or any(r[field] is None for field in ("name","phone")):
                rejected.append(rejected_row("members",i,"Invalid number of columns",r))
                continue
            n=str(r.get("name") or "").strip(); p=str(r.get("phone") or "").strip(); em=str(r.get("email") or "").strip()
            if not n or len(n)>200 or len(phone(p))<7 or len(p)>50 or phone(p) in seen or len(em)>200: rejected.append(rejected_row("members",i,"Missing/invalid name or phone, or duplicate",r))
            else:
                try:
                    joined = date({"joined_on":r.get("joined_on") or today()},"joined_on")
                    notes = txt({"notes":r.get("notes") or ""},"notes",2000,False)
                    require(not em or re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",em),"Invalid email")
                except Error as e:
                    rejected.append(rejected_row("members",i,e.msg,r))
                    continue
                accepted.append((n,p,em,joined,notes)); seen.add(phone(p))
        batch_id=None
        if d.get("commit") is True:
            for n,p,em,joined,notes in accepted:
                memberadd(c,g,n,p,em,joined,notes)
            batch_id=save_import(c,u,len(accepted),rejected)
        result={"id":batch_id,"accepted":len(accepted),"rejected":rejected,
                "rejected_count":len(rejected),"committed":d.get("commit") is True}
    elif a in ("import_terms","import_payments"):
        allowrole(u,"owner")
        result=import_financial(c,u,a.removeprefix("import_"),d)
    else: raise Error("Unknown action",404)
    if not a.startswith("import_") or d.get("commit") is True:
        audit(c,u,a,result.get("id") or d.get("id") or d.get("member_id"),g)
    return result

IMPORT_COLUMNS={
    "members":("name","phone","email","joined_on","notes"),
    "terms":("external_id","member_code","plan_id","start","fee"),
    "payments":("external_id","term_id","amount","method","day","ref"),
}

def rejected_row(kind,number,reason,record):
    return {"row":number,"reason":reason,**{field:record.get(field) for field in IMPORT_COLUMNS[kind]}}

def save_import(c,u,accepted,rejected):
    batch_id=uid()
    insert(c,"import_batches",id=batch_id,gym_id=u["gym_id"],actor=u["id"],accepted=accepted,
           rejected=len(rejected),rejected_rows=json.dumps(rejected),created=now())
    return batch_id

def import_financial(c,u,kind,d):
    g=u["gym_id"]
    reader=csv.DictReader(io.StringIO(txt(d,"csv",500000).lstrip("\ufeff")))
    require(reader.fieldnames and set(IMPORT_COLUMNS[kind])-{ "ref" }<=set(reader.fieldnames),
            "Use the CSV template for this import",400)
    committed=d.get("commit") is True
    rejected=[]
    accepted=0
    c.execute("SAVEPOINT import_preview")
    try:
        for number,record in enumerate(reader,2):
            require(number<=5001,"Max 5000 rows",400)
            c.execute("SAVEPOINT import_row")
            try:
                require(None not in record and all(record.get(field) is not None for field in IMPORT_COLUMNS[kind] if field!="ref"),
                        "Invalid number of columns",400)
                external_id=txt(record,"external_id",150)
                require(not one(c,"SELECT 1 FROM imported_records WHERE gym_id=? AND kind=? AND external_id=?",
                                g,kind,external_id),"External ID was already imported",409)
                if kind=="terms":
                    person=one(c,"SELECT id FROM members WHERE gym_id=? AND member_code=?",g,txt(record,"member_code"))
                    require(person,"Unknown member code",400)
                    result=create_term(c,u,person["id"],record,allow_history=True)
                    event="term"
                else:
                    term=scoped(c,"terms",txt(record,"term_id"),g)
                    result=record_payment(c,u,term,record)
                    event="payment"
                insert(c,"imported_records",gym_id=g,kind=kind,external_id=external_id,record_id=result["id"])
                audit(c,u,event,result["id"],g)
                accepted+=1
            except Error as error:
                c.execute("ROLLBACK TO import_row")
                rejected.append(rejected_row(kind,number,error.msg,record))
            finally:
                c.execute("RELEASE import_row")
    finally:
        if not committed:
            c.execute("ROLLBACK TO import_preview")
        c.execute("RELEASE import_preview")
    return {"id":save_import(c,u,accepted,rejected) if committed else None,"accepted":accepted,
            "rejected":rejected,"rejected_count":len(rejected),"committed":committed}

def public_user(u):return {k:u[k] for k in ("id","gym_id","role","name","email")}

def data(c,u):
    allowrole(u,*STAFF_ROLES)
    g=u["gym_id"]; role=u["role"]
    gym=one(c,"SELECT * FROM gyms WHERE id=?",g); require(gym,"Gym not found",404)
    _,crm=access(gym)
    out={"user":public_user(u),"today":today(),"gym":{k:v for k,v in gym.items() if role=="owner" or k in ("id","name","accent","logo")},"crm":crm}
    if not crm and role!="owner": return out
    out["members"]=rows(c,"SELECT id,gym_id,name,phone,email,archived,created,member_code,joined_on,notes FROM members WHERE gym_id=? ORDER BY name",g)
    if crm:
        out["policies"]=policy(c,g)
        mapping = one(c,"SELECT workspace_id,last_sync,last_error FROM gym_integrations WHERE gym_id=?",g)
        app_access,_=access(gym)
        out["integration"]={"enabled":bool(mapping and opengym_bridge.settings(mapping["workspace_id"]) and app_access)}
        if role=="owner" and mapping:
            out["integration"].update(mapping)
        for t in ("plans","terms","payments","visits","contacts"):
            out[t]=rows(c,f"SELECT * FROM {t} WHERE gym_id=?",g)
        out["attendance_actors"]={item["id"]:item["name"] for item in
            rows(c,"SELECT id,name FROM users WHERE gym_id=? AND role IN ('owner','reception')",g)}
    if role=="owner" and crm:
        out["staff"]=rows(c,"SELECT id,name,email,role,active FROM users WHERE gym_id=? AND role IN ('owner','reception')",g)
        out["audit"]=rows(c,"SELECT * FROM audit WHERE gym_id=? ORDER BY created DESC LIMIT 500",g)
    return out

MEMBER_FIELDS = "id,gym_id,name,phone,email,archived,created,member_code,joined_on,notes"

def workspace(c,u,view,member_id=None,params=None):
    g=u["gym_id"]; owner=u["role"]=="owner"; day=today()
    gym=one(c,"SELECT * FROM gyms WHERE id=?",g)
    require(gym,"Gym not found",404)
    app,crm=access(gym)
    mapping=one(c,"SELECT workspace_id,opengym_gym_id,last_sync,last_error FROM gym_integrations WHERE gym_id=?",g)
    intg_info={"enabled":bool(mapping and opengym_bridge.settings(mapping["workspace_id"]) and app),
               "entry_url":opengym_bridge.gym_entry_url(gym.get("slug") or "")}
    if owner and mapping:
        intg_info.update(mapping)
    result={"user":public_user(u),"today":day,"crm":crm,"app_entitled":app,"policies":policy(c,g),"integration":intg_info,
            "gym":gym if owner else {key:gym[key] for key in ("id","slug","name","accent","primary_color","logo","pack","trial_end","sub_start","sub_end","timezone","provisioning_status")}}
    if not crm and not (app and owner):
        return result
    if not crm and app and owner:
        require(view in ("overview","members","app_access","profile","settings"),"View requires CRM package",403)
        result["plans"]=[]
        if view=="members":
            result["app_requests"]=rows(c,"SELECT * FROM app_access_requests WHERE gym_id=? AND status='pending_approval' ORDER BY created_at DESC",g)
        elif view=="app_access":
            result["app_access"]=app_access.member_access_dashboard(c,gym,mapping,access,day,params or {})
        elif view=="profile":
            item=scoped(c,"members",member_id,g)
            result["members"]=[{key:item[key] for key in MEMBER_FIELDS.split(",")}]
            result["terms"]=[];result["payments"]=[];result["visits"]=[];result["contacts"]=[]
            result["profile"]={"photo":item["photo"],"app":app_status(c,g,member_id)}
        elif view=="settings":
            result["staff"]=rows(c,"SELECT id,name,email,role,active FROM users WHERE gym_id=? AND role IN ('owner','reception')",g)
            result["audit"]=rows(c,"SELECT * FROM audit WHERE gym_id=? ORDER BY created DESC,rowid DESC LIMIT 100",g)
            result["staff_invites"]=[]
        return result
    require(view in ("overview","members","app_access","profile","plans","payments","attendance","renewals","reports","settings"),"Unknown view",404)
    if view in ("plans","reports","settings"):
        allowrole(u,"owner")
    if view=="members":
        result["app_requests"]=rows(c,"SELECT * FROM app_access_requests WHERE gym_id=? AND status='pending_approval' ORDER BY created_at DESC",g)
    if view=="app_access":
        result["app_access"]=app_access.member_access_dashboard(c,gym,mapping,access,day,params or {})
    if view in ("overview","members","app_access","profile","plans","payments","renewals","reports","settings"):
        result["plans"]=rows(c,"SELECT * FROM plans WHERE gym_id=? ORDER BY name",g)
    if view=="settings":
        result["staff"]=rows(c,"SELECT id,name,email,role,active FROM users WHERE gym_id=? AND role IN ('owner','reception')",g)
        result["audit"]=rows(c,"SELECT * FROM audit WHERE gym_id=? ORDER BY created DESC,rowid DESC LIMIT 100",g)
        result["staff_invites"]=rows(c,"""SELECT id,name,email,expires FROM invites
            WHERE gym_id=? AND role='reception' AND used=0 AND revoked=0 ORDER BY rowid DESC""",g)
    if view in ("profile","attendance","reports"):
        result["attendance_actors"]={row["id"]:row["name"] for row in
            rows(c,"SELECT id,name FROM users WHERE gym_id=? AND role IN ('owner','reception')",g)}
    if view in ("overview","renewals"):
        latest="""WITH last_term AS (
            SELECT t.member_id,t.end,row_number() OVER (PARTITION BY t.member_id ORDER BY t.start DESC,t.id) AS ranking
            FROM terms t WHERE t.gym_id=? AND t.start<=? AND (t.cancelled_at IS NULL OR t.cancelled_at='')
        ) SELECT member_id FROM last_term lt JOIN members m ON m.id=lt.member_id
          WHERE lt.ranking=1 AND m.archived=0 AND lt.end<=?
          AND NOT EXISTS (SELECT 1 FROM terms t WHERE t.member_id=m.id AND t.start=date(lt.end,'+1 day') AND (t.cancelled_at IS NULL OR t.cancelled_at=''))"""
        latest_args=(g,day,add_days(day,7 if view=="overview" else 30))
        if view=="overview":
            total=one(c,"SELECT count(*) AS n FROM members WHERE gym_id=? AND archived=0",g)["n"]
            active=one(c,"""SELECT count(*) AS n FROM members m WHERE m.gym_id=? AND m.archived=0
                AND EXISTS(SELECT 1 FROM terms t WHERE t.member_id=m.id AND t.start<=? AND t.end>=? AND (t.cancelled_at IS NULL OR t.cancelled_at=''))""",g,day,day)["n"]
            due=one(c,"""SELECT coalesce(sum(max(0,t.fee-coalesce((SELECT sum(p.amount) FROM payments p
                WHERE p.term_id=t.id AND p.reversed_day IS NULL),0))),0) AS n FROM terms t WHERE t.gym_id=? AND (t.cancelled_at IS NULL OR t.cancelled_at='')""",g)["n"]
            renewals=one(c,"SELECT count(*) AS n FROM ("+latest+")",*latest_args)["n"]
            overdue=one(c,"SELECT count(*) AS n FROM ("+latest+" AND lt.end<?)",*latest_args,day)["n"]
            result["summary"]={"total":total,"active":active,"due":due,"renewals":renewals,"overdue":overdue}
            # Give each overview filter its own bounded slice so overdue records cannot hide upcoming renewals.
            ids=[row["member_id"] for comparison in ("<", ">=") for row in rows(
                c, latest+f" AND lt.end {comparison} ? ORDER BY lt.end,lt.member_id LIMIT 8", *latest_args, day
            )]
        else:
            ids=[row["member_id"] for row in rows(c,latest,*latest_args)]
            renewed=rows(c,"""SELECT DISTINCT t.member_id FROM terms t JOIN members m ON m.id=t.member_id
                WHERE t.gym_id=? AND m.archived=0 AND t.created>=?
                AND EXISTS (SELECT 1 FROM terms prev WHERE prev.member_id=t.member_id AND prev.start<t.start)""",
                g,add_days(day[:7]+"-01",-1))
            followups=rows(c,"""SELECT DISTINCT x.member_id FROM contacts x JOIN members m ON m.id=x.member_id
                WHERE x.gym_id=? AND m.archived=0 AND x.resolved_at IS NULL AND x.next_day<=?""",g,day)
            ids=list(dict.fromkeys(ids+[row["member_id"] for row in renewed+followups]))
        result["members"]=[];result["terms"]=[];result["payments"]=[];result["contacts"]=[]
        for offset in range(0,len(ids),400):
            chunk=ids[offset:offset+400]
            placeholders=",".join("?" for _ in chunk)
            result["members"]+=rows(c,f"SELECT {MEMBER_FIELDS} FROM members WHERE gym_id=? AND id IN ({placeholders})",g,*chunk)
            for table in ("terms","payments","contacts"):
                result[table]+=rows(c,f"SELECT * FROM {table} WHERE gym_id=? AND member_id IN ({placeholders}) ORDER BY rowid",g,*chunk)
    elif view=="profile":
        item=scoped(c,"members",member_id,g)
        result["members"]=[{key:item[key] for key in MEMBER_FIELDS.split(",")}]
        for table in ("terms","payments","visits","contacts"):
            result[table]=rows(c,f"SELECT * FROM {table} WHERE gym_id=? AND member_id=? ORDER BY rowid",g,member_id)
        result["profile"]={"photo":item["photo"],"app":app_status(c,g,member_id)}
    elif view in ("payments","attendance","reports"):
        fields="id,name,member_code,archived,joined_on" if view=="reports" else "id,name,phone,member_code,archived"
        result["members"]=rows(c,f"SELECT {fields} FROM members WHERE gym_id=? ORDER BY name",g)
        result["terms"]=rows(c,"SELECT * FROM terms WHERE gym_id=?",g)
        params=params or {}
        start=date(params,"from") if params.get("from") else None
        end=date(params,"to") if params.get("to") else None
        require(not start or not end or start<=end,"Start date must precede the end date",400)
        if view in ("payments","reports"):
            result["term_paid"]={p["term_id"]:p["total"] for p in rows(c,"""SELECT term_id,sum(amount) AS total
                FROM payments WHERE gym_id=? AND reversed_day IS NULL GROUP BY term_id""",g)}
        if view=="payments":
            method=params.get("method")
            require(not method or method in ("Cash","UPI","Card","Bank"),"Invalid payment method",400)
            result["payments"]=[] if params.get("tab")=="dues" else rows(c,
                "SELECT * FROM payments WHERE gym_id=? AND day BETWEEN ? AND ?"+(" AND method=?" if method else ""),
                g,start or "0001-01-01",end or "9999-12-31",*((method,) if method else ()))
        if view=="reports":
            first=start or day[:7]+"-01"
            last=end or day
            require(first<=last,"Start date must precede the end date",400)
            result["payments"]=rows(c,"""SELECT * FROM payments WHERE gym_id=? AND day BETWEEN ? AND ?
                UNION SELECT * FROM payments WHERE gym_id=? AND reversed_day BETWEEN ? AND ?""",g,first,last,g,first,last)
            result["visits"]=rows(c,"SELECT * FROM visits WHERE gym_id=? AND day BETWEEN ? AND ?",g,first,last)
            result["membership_report"]=report_records(c,g,"memberships",first,last)
        if view=="attendance":
            period=params.get("period","today")
            last=end if period=="custom" and end else day
            first=(start if period=="custom" and start else add_days(day,-6) if period=="week"
                   else day[:7]+"-01" if period=="month" else day)
            month_start=last[:7]+"-01"
            month=dt.date.fromisoformat(month_start)
            month_end=dt.date(month.year+(month.month==12),month.month%12+1,1)-dt.timedelta(days=1) if month!=dt.date(9999,12,1) else dt.date.max
            result["visits"]=rows(c,"""SELECT * FROM visits WHERE gym_id=? AND
                (day BETWEEN ? AND ? OR day BETWEEN ? AND ? OR day=?)""",g,first,last,month_start,month_end.isoformat(),day)
    return result

def member_directory(c,u,params):
    g = u["gym_id"]
    query = txt(params,"q",200,False)
    kind = txt(params,"filter",20,False) or "all"
    app_filter = txt(params,"app_filter",30,False) or "all"
    order = txt(params,"sort",20,False) or "name"
    require(kind in ("all","active","expiring","expired","archived","upcoming"),"Invalid member filter",400)
    require(app_filter in ("all","not_invited","invitation_pending","pending_approval","enabled","suspended","revoked","rejected"),"Invalid app access filter",400)
    require(order in ("name","name-desc","newest","dues"),"Invalid member sort",400)
    page = integer(params,"page",1,1000000) if "page" in params else 1
    current_day = today()
    plan=txt(params,"plan",100,False)
    start=date(params,"start") if params.get("start") else ""
    end=date(params,"end") if params.get("end") else ""
    require(not start or not end or start<=end,"Start date must precede the end date",400)
    sql = """WITH membership AS (
        SELECT m.id,m.member_code,m.name,m.phone,m.email,m.joined_on,m.archived,
            selected.name AS plan, selected.plan_id, selected.end AS expiry,
            EXISTS (SELECT 1 FROM terms t WHERE t.member_id=m.id AND t.start=date(selected.end,'+1 day') AND (t.cancelled_at IS NULL OR t.cancelled_at='')) AS continuous,
            coalesce((SELECT sum(max(0,t.fee-coalesce((SELECT sum(p.amount) FROM payments p
                WHERE p.term_id=t.id AND p.reversed_day IS NULL),0))) FROM terms t WHERE t.member_id=m.id AND (t.cancelled_at IS NULL OR t.cancelled_at='')),0) AS due,
            CASE WHEN m.archived THEN 'Archived' WHEN EXISTS (SELECT 1 FROM terms t WHERE t.member_id=m.id
                AND t.start<=? AND t.end>=? AND (t.cancelled_at IS NULL OR t.cancelled_at='')) THEN 'Active'
                WHEN EXISTS (SELECT 1 FROM terms t WHERE t.member_id=m.id AND t.start>? AND (t.cancelled_at IS NULL OR t.cancelled_at='')) THEN 'Upcoming'
                WHEN EXISTS (SELECT 1 FROM terms t WHERE t.member_id=m.id AND t.cancelled_at IS NOT NULL AND t.cancelled_at<>'') AND NOT EXISTS (SELECT 1 FROM terms t WHERE t.member_id=m.id AND (t.cancelled_at IS NULL OR t.cancelled_at='')) THEN 'Cancelled'
                ELSE 'Expired' END AS status,
            CASE
                WHEN EXISTS (SELECT 1 FROM app_account_links l WHERE l.gym_id=m.gym_id AND l.member_id=m.id AND l.active=1 AND l.status='enabled') THEN 'enabled'
                WHEN EXISTS (SELECT 1 FROM app_account_links l WHERE l.gym_id=m.gym_id AND l.member_id=m.id AND l.status='suspended') THEN 'suspended'
                WHEN EXISTS (SELECT 1 FROM app_account_links l WHERE l.gym_id=m.gym_id AND l.member_id=m.id AND l.status='pending_approval')
                  OR EXISTS (SELECT 1 FROM app_access_requests r WHERE r.gym_id=m.gym_id AND r.member_id=m.id AND r.status='pending_approval') THEN 'pending_approval'
                WHEN EXISTS (SELECT 1 FROM app_account_links l WHERE l.gym_id=m.gym_id AND l.member_id=m.id AND l.status='rejected')
                  OR EXISTS (SELECT 1 FROM app_access_requests r WHERE r.gym_id=m.gym_id AND r.member_id=m.id AND r.status='rejected') THEN 'rejected'
                WHEN EXISTS (SELECT 1 FROM app_account_links l WHERE l.gym_id=m.gym_id AND l.member_id=m.id AND (l.active=0 OR l.status='revoked')) THEN 'revoked'
                WHEN EXISTS (SELECT 1 FROM app_invitations i WHERE i.gym_id=m.gym_id AND i.member_id=m.id AND i.revoked=0 AND i.consumed=0) THEN 'invitation_pending'
                WHEN EXISTS (SELECT 1 FROM app_invitations i WHERE i.gym_id=m.gym_id AND i.member_id=m.id AND i.revoked=1) THEN 'revoked'
                ELSE 'not_invited'
            END AS app_state
        FROM members m LEFT JOIN terms selected ON selected.id=(
            SELECT t.id FROM terms t WHERE t.member_id=m.id
            ORDER BY (t.start<=?) DESC,
                CASE WHEN t.start<=? THEN t.end END DESC,t.start,t.id LIMIT 1)
        WHERE m.gym_id=? AND (?='' OR instr(lower(m.name),lower(?))>0 OR instr(m.phone,?)>0
            OR instr(lower(m.member_code),lower(?))>0 OR instr(lower(m.email),lower(?))>0)
    ) """
    clauses = {
        "all":"archived=0", "active":"status='Active'", "expired":"status='Expired'",
        "archived":"archived=1", "upcoming":"status='Upcoming'",
        "expiring":"status='Active' AND expiry<=? AND NOT continuous",
    }
    orders = {"name":"name COLLATE NOCASE,id","name-desc":"name COLLATE NOCASE DESC,id",
              "newest":"joined_on DESC,name COLLATE NOCASE,id","dues":"due DESC,name COLLATE NOCASE,id"}
    args = (current_day,)*5+(g,query,query,query,query,query)
    if kind=="expiring":
        args += (add_days(current_day,7),)
    where = " FROM membership WHERE " + clauses[kind]
    if app_filter != "all":
        where += " AND app_state=?"
        args += (app_filter,)
    for value,clause in ((plan,"plan_id=?"),(start,"expiry>=?"),(end,"expiry<=?")):
        if value:
            where += " AND "+clause
            args += (value,)
    total = one(c,sql+"SELECT count(*) AS n"+where,*args)["n"]
    size = 20
    page = min(page,max(1,(total+size-1)//size))
    results=rows(c,sql+"SELECT *"+where+" ORDER BY "+orders[order]+" LIMIT ? OFFSET ?",*args,size,(page-1)*size)
    for record in results:
        if record["status"]=="Active" and record["expiry"] and record["expiry"]<=add_days(current_day,7):
            if not record["continuous"]:
                record["status"]="Expiring"
        record["app_status"]=app_status(c,g,record["id"])["status"]
    return {"items":results,"total":total,"page":page,"page_size":size}

def app_status(c,g,mid):
    return app_access.app_status_detail(c,g,mid,access,today())

def app_invite(c,u,request_id,d,replay=False):
    g = u["gym_id"]
    gym = one(c,"SELECT * FROM gyms WHERE id=?",g)
    app_access_ok,crm=access(gym)
    require(app_access_ok,"This package does not include app invitations",403)
    pol = policy(c,g)
    require(u["role"]=="owner" or pol.get("allow_desk_invite",1),"Front-desk staff cannot generate app invitations",403)
    mapping = one(c,"SELECT workspace_id FROM gym_integrations WHERE gym_id=?",g)
    require(mapping and opengym_bridge.settings(mapping["workspace_id"]),"openGym is not configured for this gym",503)
    person=member(c,txt(d,"id"),g)
    fin = app_access.compute_membership_and_payment(c,g,person["id"],today(),pol)
    require(fin.get("membership_status")!="cancelled","Cannot invite a member whose membership is cancelled",409)
    existing_link = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,person["id"])
    require(not existing_link or existing_link.get("status") not in ("revoked","suspended"),
            "Member access is suspended or revoked. Restore access or disconnect the account first.",409)
    cur_st = app_status(c,g,person["id"])
    require(not cur_st.get("linked"),"Member is already connected",409)
    require(u["role"]=="owner" or pol.get("allow_desk_access_control") or cur_st.get("access_state") not in ("revoked","suspended"),
            "Member access was restricted by the gym owner; reception cannot bypass via invitation.",403)
    token=opengym_bridge.invite_token(mapping["workspace_id"],g,u["id"],request_id)
    hashed=digest(token)
    if replay:
        old=one(c,"SELECT * FROM app_invitations WHERE token=? AND gym_id=? AND member_id=?",hashed,g,person["id"])
        require(old and not old["revoked"] and not old["consumed"] and old["expires"]>time.time(),
                "This invitation is no longer available",409)
        return {"app_invite_url":opengym_bridge.invite_url(mapping["workspace_id"],token),
                "expires":old["expires"],"verification_mode":old.get("verification_mode") or "auto"}

    ver_mode = txt(d,"verification_mode",30,False) or "auto"
    require(ver_mode in ("auto","email_match","otp","owner_approval"),"Invalid verification mode",400)
    intended_email = (txt(d,"intended_email",200,False) or person.get("email") or "").strip().lower()
    intended_phone = (txt(d,"intended_phone",40,False) or person.get("phone") or "").strip()
    if ver_mode == "email_match":
        require(bool(intended_email) and re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",intended_email),"Member email is required for email verification",400)
    exp_days = integer(d,"expiry_days",1,30) if "expiry_days" in d else int(pol.get("invite_expiry_days") or 7)
    expires_at = int(time.time()) + exp_days * 86400
    otp_plain = ""
    otp_hash = ""
    otp_expires = 0
    if ver_mode == "otp":
        otp_plain = f"{secrets.randbelow(1000000):06d}"
        otp_hash = digest(otp_plain)
        otp_expires = expires_at

    c.execute("UPDATE app_invitations SET revoked=1, revoked_by=?, revoked_at=? WHERE gym_id=? AND member_id=? AND consumed=0 AND revoked=0",
              (u["id"],now(),g,person["id"]))
    inv_id = uid()
    insert(c,"app_invitations",id=inv_id,token=hashed,gym_id=g,member_id=person["id"],expires=expires_at,
           created=now(),created_by=u["id"],intended_email=intended_email,intended_phone=intended_phone,
           verification_mode=ver_mode,otp_hash=otp_hash,otp_expires=otp_expires,request_id=request_id)
    app_access.record_access_history(c,g,person["id"],"","invited",u["id"],f"Verification: {ver_mode}",{"invitation_id":inv_id,"expires":expires_at},previous_state="NOT_INVITED",new_state="INVITED",reason_code="INVITATION_PENDING",trigger_event="app_invite")
    audit(c,u,"app_invite",person["id"],g)
    out = {"app_invite_url":opengym_bridge.invite_url(mapping["workspace_id"],token),"expires":expires_at,"verification_mode":ver_mode}
    if otp_plain:
        out["verification_otp"] = otp_plain
    return out

def integration_call(c,d,path):
    workspace=txt(d,"workspace_id",200)
    mapping=one(c,"SELECT * FROM gym_integrations WHERE workspace_id=?",workspace)
    require(mapping,"Workspace not provisioned",404)
    g=mapping["gym_id"]
    gym=one(c,"SELECT * FROM gyms WHERE id=?",g)
    gym_timezone(c,g)
    enabled,_=access(gym)
    pol = policy(c,g)
    if path=="/api/integration/health":
        return {"workspace_id":workspace,"enabled":enabled,"last_sync":mapping["last_sync"],"last_error":mapping["last_error"]}
    if path=="/api/integration/ack":
        jobs=d.get("delivered_jobs",[])
        require(isinstance(jobs,list) and len(jobs)<=500,"Invalid reminder acknowledgment",400)
        require(all(isinstance(job_id,str) and len(job_id)<=100 for job_id in jobs),"Invalid reminder ID",400)
        require(enabled,"App package inactive",403)
        if d.get("error"):
            err_msg = txt(d,"error",250,False) or "openGym reported a sync failure"
            c.execute("UPDATE gym_integrations SET last_error=? WHERE gym_id=?",("openGym reported a sync failure",g))
            for job_id in jobs:
                c.execute("UPDATE notification_jobs SET attempts=attempts+1, last_error=?, updated_at=? WHERE id=? AND gym_id=?",
                          (err_msg,now(),job_id,g))
            if not mapping["last_error"]:
                audit(c,{"id":"opengym:"+workspace},"app_sync_failed",workspace,g)
        else:
            if mapping["last_error"]:
                audit(c,{"id":"opengym:"+workspace},"app_sync_recovered",workspace,g)
            ts = now()
            for job_id in jobs:
                c.execute("""UPDATE notification_jobs SET status='delivered', delivered_at=?, attempts=attempts+1, last_error='', updated_at=?
                    WHERE id=? AND gym_id=? AND due_on<=? AND status='pending'
                    AND EXISTS(SELECT 1 FROM app_account_links l WHERE l.member_id=notification_jobs.member_id
                               AND l.gym_id=notification_jobs.gym_id AND l.active=1 AND l.status='enabled')""",(ts,ts,job_id,g,today()))
            c.execute("UPDATE gym_integrations SET last_sync=?,last_error=NULL WHERE gym_id=?",(ts,g))
        return {"ok":True}
    if path=="/api/integration/claim":
        require(enabled,"App package inactive",403)
        key=digest(txt(d,"invitation",200))
        invite=one(c,"SELECT * FROM app_invitations WHERE token=? AND gym_id=?",key,g)
        require(invite and not invite["revoked"] and invite["expires"]>time.time(),
                "Invitation invalid, expired or used",409)
        person=member(c,invite["member_id"],g)
        fin = app_access.compute_membership_and_payment(c,g,person["id"],today(),pol)
        require(fin.get("membership_status")!="cancelled","Your membership with this gym has been cancelled",403)
        account=txt(d,"account_id",200)
        acct_name=txt(d,"account_name",120,False)
        acct_email=(txt(d,"account_email",200,False) or "").lower()
        acct_verified=bool(d.get("account_email_verified"))
        previous=one(c,"SELECT * FROM app_account_links WHERE member_id=? AND gym_id=?",person["id"],g)
        if previous and previous.get("status") in ("revoked","suspended"):
            raise Error("Your access to this gym is suspended or revoked. Contact reception.",403)
        if invite["consumed"]:
            require(previous and previous["account_id"]==account
                    and invite["claimed_account_id"]==account,"Invitation already used",409)
            return {"member_id":person["id"],"member_code":person["member_code"],
                    "status":previous.get("status") or ("enabled" if previous["active"] else "revoked")}
        require(not previous or previous["account_id"]==account,"This member is linked to a different openGym account",409)
        existing=one(c,"SELECT member_id FROM app_account_links WHERE gym_id=? AND account_id=?",g,account)
        require(not existing or existing["member_id"]==person["id"],"Account is already linked",409)

        ver_mode = invite.get("verification_mode") or "auto"
        intended_email = (invite.get("intended_email") or "").strip().lower()
        if ver_mode == "email_match":
            require(intended_email and acct_verified and acct_email == intended_email,
                    "Verified email matching the gym member record is required to claim this invitation",403)
        elif ver_mode == "otp":
            supplied_otp = txt(d,"otp",20,False)
            require(bool(supplied_otp) and invite.get("otp_expires",0) > time.time()
                    and hmac.compare_digest(digest(supplied_otp), invite.get("otp_hash","")),
                    "Enter the valid 6-digit verification code provided by your gym",403)
        elif intended_email and acct_verified and acct_email and acct_email != intended_email:
            raise Error("This invitation was issued for a different email address",403)

        needs_approval = bool(pol.get("require_owner_approval_on_invite")) or ver_mode == "owner_approval" or not bool(pol.get("auto_grant_eligible", 1))
        link_status = "pending_approval" if needs_approval else "enabled"
        active_flag = 0 if needs_approval else 1
        approval_method = "pending" if needs_approval else "invite"
        approved_by = None if needs_approval else (invite.get("created_by") or "owner")
        approved_at = None if needs_approval else now()
        ts = now()

        c.execute("""INSERT INTO app_account_links(member_id,gym_id,account_id,active,linked_at,status,approval_method,
            approved_by,approved_at,status_reason,status_changed_by,status_changed_at,last_verified_at,account_name,account_email,account_email_verified,
            access_reason_code,last_access_status,access_granted_at,updated_by,created_at,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
            ON CONFLICT(member_id) DO UPDATE SET account_id=excluded.account_id, active=excluded.active, linked_at=excluded.linked_at,
            status=excluded.status, approval_method=excluded.approval_method, approved_by=excluded.approved_by, approved_at=excluded.approved_at,
            status_reason='', restriction_reason='', access_reason_code=excluded.access_reason_code, last_access_status=excluded.last_access_status,
            access_granted_at=COALESCE(app_account_links.access_granted_at, excluded.access_granted_at),
            status_changed_by=excluded.status_changed_by, status_changed_at=excluded.status_changed_at,
            updated_by=excluded.updated_by, updated_at=excluded.updated_at,
            last_verified_at=excluded.last_verified_at, account_name=excluded.account_name, account_email=excluded.account_email,
            account_email_verified=excluded.account_email_verified""",
            (person["id"],g,account,active_flag,ts,link_status,approval_method,approved_by,approved_at,"",
             approved_by or account,ts,ts,acct_name,acct_email,1 if acct_verified else 0,
             "PENDING_APPROVAL" if needs_approval else "ELIGIBLE",
             "PENDING_APPROVAL" if needs_approval else "ACTIVE",
             None if needs_approval else ts,account,ts,ts))
        c.execute("UPDATE app_invitations SET consumed=1, claimed_account_id=?, accepted_at=? WHERE token=?",(account,ts,key))
        link_row = one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND member_id=?",g,person["id"])
        gate = app_access.evaluate_member_access(c,gym,mapping,person,link_row,None,invite,access,today(),issue_grant=False,pol=pol)
        if active_flag:
            c.execute("UPDATE app_account_links SET last_evaluated_at=?, last_access_status=?, access_reason_code=?, restriction_reason=? WHERE gym_id=? AND member_id=?",
                      (ts, gate["access_status"], gate["reason_code"], "" if gate["allowed"] else gate["message"][:300], g, person["id"]))
        app_access.record_access_history(c,g,person["id"],account,"claimed",account,f"Mode: {ver_mode}",previous_state="INVITED",new_state="PENDING_APPROVAL" if needs_approval else gate["access_status"],reason_code="PENDING_APPROVAL" if needs_approval else gate["reason_code"],trigger_event="invite_claimed")
        if active_flag and gate["allowed"]:
            app_access.record_access_history(c,g,person["id"],account,"approved",approved_by or "invite","Pre-approved invitation",previous_state="INVITED",new_state=gate["access_status"],reason_code=gate["reason_code"],trigger_event="invite_claimed")
            app_access.add_member_notification(c,g,person["id"],"access_granted","App access granted",f"Your {gym['name']} fitness app access is active.",pol=pol,dedup_key=f"granted:{invite.get('id') or key[:12]}")
            schedule_reminders(c,g,person["id"])
        elif active_flag:
            schedule_reminders(c,g,person["id"])
        app_access.touch_integration_sync(c,g)
        audit(c,{"id":"opengym:"+workspace},"app_claim",person["id"],g)
        return {"member_id":person["id"],"member_code":person["member_code"],"status":link_status}
    if path=="/api/integration/request-access":
        require(enabled,"App package inactive",403)
        account=txt(d,"account_id",200)
        acct_name=txt(d,"account_name",120,False) or "Member"
        acct_email=(txt(d,"account_email",200,False) or "").lower()
        acct_verified=bool(d.get("account_email_verified"))
        req_phone=txt(d,"phone",40,False)
        req_note=txt(d,"note",300,False)
        existing_link=one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND account_id=?",g,account)
        if existing_link:
            st=existing_link.get("status") or ("enabled" if existing_link["active"] else "revoked")
            if st == "enabled" and existing_link["active"]:
                raise Error("Your account already has access to this gym",409)
            if st == "revoked":
                raise Error("Your access to this gym was disabled. Contact reception.",403)
        prev_req=one(c,"SELECT * FROM app_access_requests WHERE gym_id=? AND account_id=?",g,account)
        if prev_req and prev_req["status"]=="pending_approval":
            return {"ok":True,"status":"pending_approval","request_id":prev_req["id"],"duplicate":True}
        if prev_req and prev_req["status"]=="rejected":
            raise Error("Your previous request was declined. Contact gym reception.",403)
        req_id=uid()
        ts=now()
        c.execute("""INSERT INTO app_access_requests(id,gym_id,account_id,account_name,account_email,account_email_verified,
            phone,note,status,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,'pending_approval',?,?)""",
            (req_id,g,account,acct_name,acct_email,1 if acct_verified else 0,req_phone,req_note,ts,ts))
        app_access.record_access_history(c,g,None,account,"access_requested",account,req_note or "Self-service access request")
        audit(c,{"id":"opengym:"+workspace},"app_access_requested",req_id,g)
        return {"ok":True,"status":"pending_approval","request_id":req_id}
    if path=="/api/integration/disconnect":
        account=txt(d,"account_id",200)
        unlinked=c.execute("""UPDATE app_account_links SET active=0, status='revoked', status_reason='Disconnected by member',
            status_changed_by=?, status_changed_at=? WHERE gym_id=? AND account_id=? AND active=1 RETURNING member_id""",
            (account,now(),g,account)).fetchone()
        if unlinked:
            c.execute("UPDATE app_invitations SET revoked=1, revoked_by=?, revoked_at=? WHERE gym_id=? AND member_id=?",(account,now(),g,unlinked["member_id"]))
            c.execute("UPDATE offline_access_grants SET revoked=1 WHERE gym_id=? AND member_id=?",(g,unlinked["member_id"]))
            app_access.record_access_history(c,g,unlinked["member_id"],account,"revoked",account,"Disconnected by member")
            audit(c,{"id":"opengym:"+workspace},"app_disconnect",unlinked["member_id"],g)
        return {"ok":True}
    if path=="/api/integration/gate":
        account=txt(d,"account_id",200,False)
        gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
        app_access.touch_integration_sync(c,g)
        return {
            "allowed":gate["allowed"],"access_status":gate["access_status"],"state":gate["state"],
            "reason_code":gate["reason_code"],"reason":gate.get("reason",""),"message":gate.get("message",""),
            "gym_id":gate.get("gym_id"),"member_id":gate.get("member_id"),
            "membership_status":gate.get("membership_status"),
            "payment_status":gate.get("payment_status"),
            "outstanding_amount":gate.get("outstanding_amount",0),
            "membership_starts_at":gate.get("membership_starts_at"),
            "membership_expires_at":gate.get("membership_expires_at"),
            "expired_on":gate.get("expired_on"),
            "grace_period_ends_at":gate.get("grace_period_ends_at"),
            "suspended_until":gate.get("suspended_until"),
            "features_restricted":gate.get("features_restricted",False),
            "in_grace_period":gate.get("in_grace_period",False),
            "offline_grant":gate.get("offline_grant"),
            "evaluated_at":gate.get("evaluated_at"),
            "gym":gate.get("gym"),
        }
    if path=="/api/integration/leaderboard":
        account=txt(d,"account_id",200)
        gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
        require(gate["allowed"],gate.get("reason") or "Access denied",403)
        require(not gate.get("features_restricted"),"Leaderboard is restricted while membership is expired",403)
        app_access.touch_integration_sync(c,g)
        return app_access.leaderboard_view(c,g,gate["member"]["id"],today())
    if path=="/api/integration/leaderboard/prefs":
        account=txt(d,"account_id",200)
        gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
        require(gate["allowed"],gate.get("reason") or "Access denied",403)
        require(not gate.get("features_restricted"),"Leaderboard is restricted while membership is expired",403)
        opted_in = 1 if d.get("opted_in") else 0
        disp = txt(d,"display_name",60,False) or gate["member"]["name"]
        c.execute("""INSERT INTO leaderboard_prefs(gym_id,member_id,account_id,opted_in,display_name,updated_at)
            VALUES (?,?,?,?,?,?) ON CONFLICT(gym_id,member_id) DO UPDATE SET
            opted_in=excluded.opted_in, display_name=excluded.display_name, account_id=excluded.account_id, updated_at=excluded.updated_at""",
            (g,gate["member"]["id"],account,opted_in,disp,now()))
        app_access.touch_integration_sync(c,g)
        return app_access.leaderboard_view(c,g,gate["member"]["id"],today())
    if path=="/api/integration/leaderboard/events":
        account=txt(d,"account_id",200)
        gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
        require(gate["allowed"],gate.get("reason") or "Access denied",403)
        require(not gate.get("features_restricted"),"Leaderboard is restricted while membership is expired",403)
        events = d.get("events",[])
        require(isinstance(events,list),"Invalid workout events",400)
        res = app_access.leaderboard_ingest(c,g,gate["member"]["id"],account,events,today())
        app_access.touch_integration_sync(c,g)
        return {**res, "leaderboard":app_access.leaderboard_view(c,g,gate["member"]["id"],today())}
    if path=="/api/integration/notifications":
        account=txt(d,"account_id",200)
        linked=one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND account_id=?",g,account)
        gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
        if not gate["allowed"]:
            require(linked,"Access denied",403)
            mid=linked["member_id"]
            access_notifs=rows(c,"""SELECT id,kind,title,message,read_at,created_at FROM member_notifications
                WHERE gym_id=? AND member_id=? ORDER BY created_at DESC LIMIT 20""",g,mid)
            return {"notifications":[],"access_notifications":access_notifs}
        mid=gate["member"]["id"]
        jobs=rows(c,"""SELECT j.id,j.due_on,j.status,j.attempts,j.last_error,j.delivered_at,j.acknowledged_at,t.name AS plan_name,t.end AS expires
            FROM notification_jobs j JOIN terms t ON t.id=j.term_id
            WHERE j.gym_id=? AND j.member_id=? AND j.status IN ('pending','delivered','acknowledged') AND j.due_on<=?
            ORDER BY j.due_on DESC LIMIT 20""",g,mid,today())
        access_notifs=rows(c,"""SELECT id,kind,title,message,read_at,created_at FROM member_notifications
            WHERE gym_id=? AND member_id=? ORDER BY created_at DESC LIMIT 20""",g,mid)
        return {"notifications":jobs,"access_notifications":access_notifs}
    if path=="/api/integration/notifications/ack":
        account=txt(d,"account_id",200)
        linked=one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND account_id=?",g,account)
        gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
        require(gate["allowed"] or linked,gate.get("reason") or "Access denied",403)
        mid=gate["member"]["id"] if gate.get("member") else linked["member_id"]
        job_id=txt(d,"job_id",100)
        if gate["allowed"]:
            c.execute("UPDATE notification_jobs SET status='acknowledged', acknowledged_at=?, updated_at=? WHERE id=? AND gym_id=? AND member_id=?",
                      (now(),now(),job_id,g,mid))
        c.execute("UPDATE member_notifications SET read_at=? WHERE id=? AND gym_id=? AND member_id=? AND read_at IS NULL",
                  (now(),job_id,g,mid))
        return {"ok":True}
    require(path=="/api/integration/snapshot","Not found",404)
    account=txt(d,"account_id",200)
    linked=one(c,"SELECT * FROM app_account_links WHERE gym_id=? AND account_id=?",g,account)
    require(linked,"Account not linked",404)
    gate=app_access.evaluate_member_gate(c,gym,mapping,account,access,today())
    app_access.touch_integration_sync(c,g)
    if not gate["allowed"]:
        return {
            "enabled":False,"access_status":gate["access_status"],"state":gate["state"],
            "reason_code":gate["reason_code"],"reason":gate.get("reason",""),"message":gate.get("message",""),
            "membership_status":gate.get("membership_status"),
            "payment_status":gate.get("payment_status"),
            "outstanding_amount":gate.get("outstanding_amount",0),
            "membership_expires_at":gate.get("membership_expires_at"),
            "grace_period_ends_at":gate.get("grace_period_ends_at"),
            "suspended_until":gate.get("suspended_until"),
            "gym":gate.get("gym"),
        }
    mid=linked["member_id"]
    person=gate["member"]
    branding=gate["gym"]
    return {
        "enabled":True,
        "state":"enabled",
        "today":today(),
        "access_state":gate["access_status"],
        "reason_code":gate["reason_code"],
        "gym":branding,
        "member_code":person["member_code"],
        "membership_status":gate["membership_status"],
        "payment_status":gate["payment_status"],
        "outstanding_amount":gate["outstanding_amount"],
        "membership_expires_at":gate["membership_expires_at"],
        "grace_period_ends_at":gate["grace_period_ends_at"],
        "features_restricted":gate["features_restricted"],
        "in_grace_period":gate["in_grace_period"],
        "offline_grant":gate["offline_grant"],
        "access_status":{
            "status":gate["access_status"],
            "approval_method":linked.get("approval_method") or "invite",
            "approved_at":linked.get("approved_at"),
            "last_verified_at":linked.get("last_verified_at"),
        },
        "policy":{
            "leaderboard_enabled":bool(pol.get("leaderboard_enabled",1)),
            "expiry_access_policy":pol.get("expiry_access_policy","keep_enabled"),
            "offline_access_enabled":bool(pol.get("offline_access_enabled",1)),
        },
        "memberships":rows(c,"SELECT name,start,end,fee,payment_due_date,cancelled_at FROM terms WHERE gym_id=? AND member_id=? ORDER BY start",g,mid),
        "payments":rows(c,"SELECT receipt_no,amount,day,reversed_day FROM payments WHERE gym_id=? AND member_id=? ORDER BY day",g,mid),
        "notifications":rows(c,"SELECT id,kind,title,message,created_at FROM member_notifications WHERE gym_id=? AND member_id=? AND read_at IS NULL ORDER BY created_at DESC LIMIT 10",g,mid),
        "reminders":rows(c,"""SELECT j.id,j.due_on,t.end AS expires FROM notification_jobs j JOIN terms t ON t.id=j.term_id
            WHERE j.gym_id=? AND j.member_id=? AND j.status='pending' AND j.due_on<=? AND t.end>=? AND (t.cancelled_at IS NULL OR t.cancelled_at='') ORDER BY j.due_on""",g,mid,today(),today()),
    }

def reset_limit(key,limit=5,window_s=900):
    with RATE_LOCK:
        current=time.monotonic()
        for previous in tuple(RESET_RATE):
            if RESET_RATE[previous][0] <= current:
                RESET_RATE.pop(previous)
        if len(RESET_RATE)>=10000 and key not in RESET_RATE:
            return False
        expires,count=RESET_RATE.get(key,(current+window_s,0))
        RESET_RATE[key]=(expires,count+1)
        return count<limit

def replace_password(c,u,value):
    require(isinstance(value,str) and 10<=len(value)<=200 and value.strip(),"Use a password between 10 and 200 characters",400)
    require(not security_utils.is_common_password(value, DEMO_MODE),"Choose a less common password",400)
    update(c,"users",u["id"],**{"pass":password(value)})
    c.execute("DELETE FROM sessions WHERE user_id=?",(u["id"],))
    c.execute("DELETE FROM password_resets WHERE user_id=?",(u["id"],))
    audit(c,u,"password_changed",u["id"])


TERMS_VERSION = "2026-12-07"
ACCOUNT_TIMEOUT = 86400 * 7
SESSION_IDLE_TIMEOUT = max(300, int(os.environ.get("LOOPVEIL_SESSION_IDLE_SECONDS", str(8 * 3600))))
PRODUCTION_MODE = False
GOOGLE_PATH = google_identity.CALLBACK


def email_address(raw):
    value = str(raw or "").strip().lower()
    require(len(value)<=254 and re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",value),
            "Enter a valid email address",400)
    return value


def new_password(data, field="password", confirm=True):
    value = data.get(field)
    require(isinstance(value,str) and 10<=len(value)<=200 and value.strip(),
            "Use a password between 10 and 200 characters",400)
    require(not security_utils.is_common_password(value, DEMO_MODE),"Choose a less common password",400)
    if confirm or "confirm_password" in data:
        require(value==data.get("confirm_password"),"Passwords do not match",400)
    return value


def account_rate(handler, purpose, identifier=None, limit_ip=30, limit_id=8, window_s=900):
    ip=handler.client_ip()
    require(reset_limit((purpose,"ip",ip),limit=limit_ip,window_s=window_s),"Too many requests. Try again later.",429)
    if identifier:
        require(reset_limit((purpose,"record",identifier),limit=limit_id,window_s=window_s),"Too many requests. Try again later.",429)


def flow_cookie(c, account_id):
    token=secrets.token_urlsafe(32)
    epoch=int(time.time())
    c.execute("DELETE FROM account_flows WHERE expires<=?",(epoch,))
    insert(c,"account_flows",token=digest(token),pending_id=account_id,expires=epoch+ACCOUNT_TIMEOUT)
    return cookie_value("lv_onboard",token,ACCOUNT_TIMEOUT)


def cookie_value(name, value, lifetime, same_site="Strict", path="/", http_only=True):
    secure="; Secure" if os.environ.get("LOOPVEIL_HTTPS")=="1" else ""
    httponly="; HttpOnly" if http_only else ""
    return f"{name}={value}; Path={path}{httponly}; SameSite={same_site}; Max-Age={lifetime}{secure}"

def csrf_cookie_value(token, lifetime=ACCOUNT_TIMEOUT):
    return cookie_value("lv_csrf", token, lifetime, same_site="Strict", path="/", http_only=False)

def mfa_enforced():
    return PRODUCTION_MODE or os.environ.get("LOOPVEIL_REQUIRE_MFA")=="1"


def pending_account(c, browser_token):
    epoch=int(time.time())
    account=one(c,"""SELECT p.* FROM account_flows f JOIN pending_accounts p ON p.id=f.pending_id
        WHERE f.token=? AND f.expires>? AND (p.stage!='email' OR p.created>=?)""",
        digest(browser_token),epoch,epoch-86400)
    require(account,"Resume your registration from the sign-in page",401)
    return account


def next_onboarding(account):
    return {"email":"/verify","setup":"/setup","approval":"/pending","active":"/"}[account["stage"]]


def issue_email_verification(c, account):
    epoch=int(time.time())
    prior=one(c,"SELECT issued FROM email_verifications WHERE pending_id=?",account["id"])
    require(not prior or prior["issued"]+60<=epoch,"Wait a minute before requesting another link",429)
    token=secrets.token_urlsafe(32)
    c.execute("DELETE FROM email_verifications WHERE pending_id=?",(account["id"],))
    insert(c,"email_verifications",token=digest(token),pending_id=account["id"],expires=epoch+1800,issued=epoch)
    return ("send_verification",account["email"],token)


def reserved_email(c,email,include_pending=True):
    if email in DEMO_EMAILS or one(c,"SELECT id FROM users WHERE email=?",email):
        return True
    return include_pending and bool(one(c,"SELECT id FROM pending_accounts WHERE email=?",email))


def clear_expired_pending(c):
    c.execute("DELETE FROM pending_accounts WHERE stage='email' AND created<?",(int(time.time())-86400,))


def onboarding_fields(data):
    result={field:txt(data,field,required=True) for field in ("name","phone","location","city","region","country","timezone")}
    raw=result["phone"]
    digits=re.sub(r"\D","",raw)
    require(re.fullmatch(r"\+[0-9 ()-]+",raw) and re.fullmatch(r"[1-9][0-9]{7,14}",digits),
            "Enter an international phone number, including the country code",400)
    result["phone"]="+"+digits
    zone(result["timezone"])
    result["logo"]=image_value(data,"logo")
    result["estimated_members"]=integer(data,"estimated_members",0,1000000) if data.get("estimated_members") not in (None,"") else None
    return result


def fingerprint(c, value):
    key=one(c,"SELECT value FROM installation_secrets WHERE name='staff_invite'")["value"]
    return hmac.new(key,value.encode(),hashlib.sha256).hexdigest()


def trial_keys(c,account,details):
    local,_,domain=account["email"].partition("@")
    if domain in ("gmail.com","googlemail.com"):
        local=local.split("+",1)[0].replace(".","")
        domain="gmail.com"
    premises="|".join("".join(char for char in details[field].casefold() if char.isalnum())
                       for field in ("name","location","city","region","country"))
    factors={"phone":details["phone"],"email":local+"@"+domain,"premises":premises}
    if account["google_subject"]:
        factors["google"]=account["google_subject"]
    return [fingerprint(c,"trial\0"+kind+"\0"+value) for kind,value in factors.items()]


def provision_owner(c, account, details):
    require(account["verified_at"] and account["terms_accepted_at"],"Verify your account and accept the terms first",403)
    require(not reserved_email(c,account["email"],False),"This email already has a Loopveil account",409)
    previous=GYM_TZ.set(zone(details["timezone"]))
    try:
        gym= gymadd(c,{**details,"owner_name":account["name"],"email":account["email"],"trial_days":14})
    finally:
        GYM_TZ.reset(previous)
    update(c,"gyms",gym,**{key:details[key] for key in ("city","region","country","timezone","logo","estimated_members")})
    identifier=uid()
    insert(c,"users",id=identifier,gym_id=gym,role="owner",name=account["name"],email=account["email"],
           created=now(),email_verified_at=account["verified_at"],terms_accepted_at=account["terms_accepted_at"],
           terms_version=TERMS_VERSION,**{"pass":account["pass"]})
    if account["google_subject"]:
        insert(c,"external_identities",provider="google",subject=account["google_subject"],user_id=identifier,linked_at=now())
    app_access.ensure_default_policy(c,gym,new_gym=True)
    c.executemany("INSERT INTO trial_claims VALUES (?,?,?) ON CONFLICT(fingerprint) DO NOTHING",
                  ((key,gym,now()) for key in trial_keys(c,account,details)))
    update(c,"pending_accounts",account["id"],stage="active",workspace=None,user_id=identifier,
           google_subject=None,**{"pass":None})
    app_access.provision_gym_workspace(c,gym,actor=identifier)
    audit(c,{"id":identifier},"owner_activated",gym,gym)
    return identifier


def live_invite(c, code=None, identifier=None):
    value=one(c,"SELECT * FROM invites WHERE "+("id=?" if identifier else "token=?"),
              identifier if identifier else digest(code))
    gym=one(c,"SELECT * FROM gyms WHERE id=?",value["gym_id"]) if value else None
    require(value and value["role"]=="reception" and not value["member_id"] and not value["used"]
            and not value["revoked"] and value["expires"]>time.time(),"Staff invite invalid, used or expired",400)
    require(access(gym)[1],"Gym access inactive",403)
    return value


def verify_staff_code(c,handler,invite,supplied):
    account_rate(handler,"staff-attempts",invite["id"])
    record=one(c,"SELECT * FROM staff_verifications WHERE invitation_id=?",invite["id"])
    checked=bool(record and record["expires"]>time.time() and record["failures"]<5)
    hashed=fingerprint(c,"staff\0"+invite["id"]+"\0"+supplied)
    if checked and hmac.compare_digest(record["code"],hashed):
        return
    if checked:
        c.execute("UPDATE staff_verifications SET failures=failures+1 WHERE invitation_id=?",(invite["id"],))
        c.commit()
    raise Error("Verification code is invalid or expired. Request a new code.")


def accept_staff(c, invitation, password_hash=None, google_subject=None, verified=True):
    require(not reserved_email(c,invitation["email"],False),"This email already has a Loopveil account",409)
    c.execute("DELETE FROM pending_accounts WHERE email=? AND stage!='active'",(invitation["email"],))
    identifier=uid()
    insert(c,"users",id=identifier,gym_id=invitation["gym_id"],role="reception",name=invitation["name"],
           email=invitation["email"],created=now(),email_verified_at=now() if verified else None,
           **{"pass":password_hash})
    if google_subject:
        insert(c,"external_identities",provider="google",subject=google_subject,user_id=identifier,linked_at=now())
    update(c,"invites",invitation["id"],used=1)
    c.execute("DELETE FROM staff_verifications WHERE invitation_id=?",(invitation["id"],))
    audit(c,{"id":identifier},"staff_join",invitation["id"],invitation["gym_id"])
    return identifier


def require_ownership(c, handler, user, data):
    session=one(c,"SELECT reauth_until FROM sessions WHERE token=?",digest(handler.cookie("lv_auth")))
    if session and session["reauth_until"]>time.time():
        return
    account_rate(handler,"reauth",user["id"])
    if user.get("mfa_enabled") and data.get("totp_code"):
        secret = mfa_service.decrypt_totp_secret(c, user["mfa_secret_enc"])
        step = mfa_service.verify_totp_code(secret, txt(data, "totp_code", 20), user.get("mfa_last_step", -1))
        require(step is not None, "Invalid MFA code", 403)
        update(c, "users", user["id"], mfa_last_step=step)
        c.execute("UPDATE sessions SET reauth_until=? WHERE token=?", (int(time.time()) + 300, digest(handler.cookie("lv_auth"))))
        return
    proof=data.get("current_password")
    require(isinstance(proof,str) and len(proof)<=200 and checkpw(proof,user["pass"]),
            "Confirm your password or verify with Google to continue",403)


def require_step_up(c, handler, user):
    if not user.get("mfa_enabled"):
        return
    session = one(c, "SELECT reauth_until FROM sessions WHERE token=?", digest(handler.cookie("lv_auth")))
    require(session and session["reauth_until"] > time.time(), "Step-up MFA verification required. Verify your authenticator code.", 403)


def account_details(c, handler, user):
    active=digest(handler.cookie("lv_auth"))
    sessions=rows(c,"""SELECT public_id,started,client,expires,last_seen_at,token=? AS current FROM sessions
        WHERE user_id=? AND expires>? ORDER BY current DESC,expires DESC""",active,user["id"],int(time.time()))
    fresh=one(c,"SELECT reauth_until,csrf_secret FROM sessions WHERE token=?",active)
    linked=one(c,"SELECT 1 FROM external_identities WHERE user_id=? AND provider='google'",user["id"])
    csrf_tok = security_utils.derive_csrf_token(fresh.get("csrf_secret",""), active) if fresh else ""
    return {**public_user(user),"photo":user["photo"],"verified":bool(user["email_verified_at"]),
            "has_password":bool(user["pass"]),"google_linked":bool(linked),"sessions":sessions,
            "mfa_enabled":bool(user.get("mfa_enabled")),
            "mfa_required":bool(mfa_enforced() and user.get("role")=="owner"),
            "csrf_token":csrf_tok,
            "reauthenticated":bool(fresh and fresh["reauth_until"]>time.time())}


def report_records(c,g,name,start,end):
    day=today()
    if name=="dues":
        return rows(c,"""SELECT m.member_code,m.name,sum(max(0,t.fee-coalesce((SELECT sum(p.amount)
            FROM payments p WHERE p.term_id=t.id AND p.reversed_day IS NULL),0))) AS due_paise
            FROM members m JOIN terms t ON t.member_id=m.id WHERE m.gym_id=?
            GROUP BY m.id HAVING due_paise>0 ORDER BY due_paise DESC,m.name""",g)
    if name=="memberships":
        return rows(c,"""SELECT m.id AS member_id,m.member_code,m.name,t.name AS plan,t.start,t.end AS expiry,
            CASE WHEN t.start<=? AND t.end>=? THEN 'Active' WHEN t.start>? THEN 'Upcoming' ELSE 'Expired' END AS status
            FROM members m LEFT JOIN terms t ON t.id=(
              SELECT x.id FROM terms x WHERE x.member_id=m.id
              ORDER BY CASE WHEN x.start<=? AND x.end>=? THEN 0 WHEN x.start>? THEN 1 ELSE 2 END,
                CASE WHEN x.start>? THEN x.start END, x.end DESC, x.id LIMIT 1)
            WHERE m.gym_id=? AND m.archived=0 ORDER BY m.name,m.id""",end,end,end,end,end,end,end,g)
    if name=="collections":
        return rows(c,"""SELECT day,sum(received) AS received_paise,sum(reversed) AS reversed_paise,
                sum(received-reversed) AS net_paise FROM (
            SELECT day,amount AS received,0 AS reversed FROM payments WHERE gym_id=? AND day BETWEEN ? AND ?
            UNION ALL
            SELECT reversed_day,0,amount FROM payments WHERE gym_id=? AND reversed_day BETWEEN ? AND ?
            ) GROUP BY day ORDER BY day""",g,start,end,g,start,end)
    if name=="methods":
        amounts=rows(c,"""SELECT method,sum(CASE WHEN day BETWEEN ? AND ? THEN amount ELSE 0 END -
            CASE WHEN reversed_day BETWEEN ? AND ? THEN amount ELSE 0 END) AS net_paise FROM payments WHERE gym_id=?
            GROUP BY method""",start,end,start,end,g)
        totals={row["method"]:row["net_paise"] for row in amounts}
        return [{"method":method,"net_paise":totals.get(method,0)} for method in ("Cash","UPI","Card","Bank")]
    if name=="plans":
        return rows(c,"""SELECT p.name,count(DISTINCT m.id) AS active_members FROM plans p
            LEFT JOIN terms t ON t.plan_id=p.id AND t.start<=? AND t.end>=?
            LEFT JOIN members m ON m.id=t.member_id AND m.archived=0
            WHERE p.gym_id=? GROUP BY p.id ORDER BY p.name""",end,end,g)
    if name=="renewals":
        result=[]
        for row in rows(c,"""SELECT m.member_code,m.name,t.start,t.end,t.created,t.name AS plan,t.member_id
              FROM terms t JOIN members m ON m.id=t.member_id AND m.archived=0
              WHERE t.gym_id=? ORDER BY t.member_id,t.start""",g):
            if not result or result[-1]["member_id"]!=row["member_id"]:
                result.append({"member_id":row["member_id"],"records":[]})
            result[-1]["records"].append(row)
        exported=[]
        for group in result:
            records=group["records"]
            for row in records[1:]:
                created=local_date(row["created"])
                if start<=created<=end:
                    exported.append({"member_code":row["member_code"],"name":row["name"],"status":"Renewed",
                                     "plan":row["plan"],"start":row["start"],"expiry":row["end"]})
            started=[row for row in records if row["start"]<=day]
            latest=started[-1] if started else None
            if latest and latest["end"]<day and start<=latest["end"]<=end:
                exported.append({"member_code":latest["member_code"],"name":latest["name"],"status":"Expired",
                                 "plan":latest["plan"],"start":latest["start"],"expiry":latest["end"]})
        return exported
    raise Error("Unknown report",404)

REPORT_COLUMNS={
    "collections":("day","received_paise","reversed_paise","net_paise"),
    "dues":("member_code","name","due_paise"),
    "memberships":("member_code","name","plan","start","expiry","status"),
    "methods":("method","net_paise"),
    "plans":("name","active_members"),
    "renewals":("member_code","name","status","plan","start","expiry"),
}
EXPORT_COLUMNS={
    "members":("member_code","name","phone","email","joined_on","notes","archived"),
    "payments":("id","term_id","member_id","amount","method","day","ref","actor","created","reversed_day","reversal_reason","receipt_no","prior_paid"),
    "visits":("id","member_id","day","at","actor","reason"),
    "terms":("id","member_id","plan_id","name","start","end","fee","created"),
    "contacts":("id","member_id","day","outcome","next_day","actor","term_id","resolved_at"),
    "plans":("id","name","days","fee","active"),
    "audit":("id","created","actor","action","record"),
}

def export_records(c,g,name,params):
    start=date(params,"start","0001-01-01")
    end=date(params,"end","9999-12-31")
    require(start<=end,"Start date must precede the end date",400)
    dates={"members":("joined_on",),"payments":("day","reversed_day"),"visits":("day",),
           "terms":("start","end"),"contacts":("day",),"audit":()}
    sql=f"SELECT {','.join(EXPORT_COLUMNS[name])} FROM {name} WHERE gym_id=?"
    args=(g,)
    if "start" in params or "end" in params:
        fields=("day",) if name=="payments" and params.get("mode")=="payments" else dates.get(name,())
        if fields:
            sql+=" AND ("+" OR ".join(f"{field} BETWEEN ? AND ?" for field in fields)+")"
            args+=(start,end)*len(fields)
    if name=="payments" and params.get("method"):
        require(params["method"] in ("Cash","UPI","Card","Bank"),"Invalid payment method",400)
        sql+=" AND method=?"
        args+=(params["method"],)
    if name=="audit":
        sql+=" ORDER BY created DESC,rowid DESC"
    return rows(c,sql,*args)

def receipt_document(c,gym,payment):
    term=scoped(c,"terms",payment["term_id"],gym["id"])
    person=scoped(c,"members",payment["member_id"],gym["id"])
    def currency(paise):
        return f"₹{Decimal(paise)/100:,.2f}"
    paid=payment["prior_paid"] or 0
    fields={"Receipt":payment["receipt_no"],"Member":person["name"],"Member ID":person["member_code"],
            "Plan":term["name"],"Payment date":payment["day"],"Method":payment["method"],
            "Membership fee":currency(term["fee"]),"Previously received":currency(paid),
            "Amount received":currency(payment["amount"]),
            "Balance after payment":currency(max(0,term["fee"]-paid-payment["amount"])),
            "Status":f"Reversed on {payment['reversed_day']}" if payment["reversed_day"] else "Recorded"}
    detail="".join(f"<tr><th scope='row'>{key}</th><td>{escape(str(value or ''))}</td></tr>" for key,value in fields.items())
    return (f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    <title>{escape(payment['receipt_no'])}</title><style>body{{font:1rem system-ui;margin:2rem}} main{{max-width:42rem;margin:auto}}
    table{{border-collapse:collapse;width:100%}}th,td{{text-align:left;padding:.55rem;border-bottom:1px solid #ddd}} </style>
    <main><h1>{escape(gym['name'])}</h1><h2>Membership payment receipt</h2><table>{detail}</table></main></html>""").encode()

def csv_data(records,columns=None):
    output=io.StringIO(newline="")
    if columns or records:
        writer=csv.DictWriter(output,fieldnames=columns or list(records[0]),extrasaction="ignore")
        writer.writeheader()
        for record in records:
            sanitized={}
            for field,value in record.items():
                if isinstance(value,str) and value.lstrip(" ").startswith(("=","+","-","@","\t","\r","\n")):
                    value="'"+value
                sanitized[field]=value
            writer.writerow(sanitized)
    return output.getvalue().encode("utf-8")

def demo():
    global DEMO_MODE
    DEMO_MODE = True
    with closing(connect()) as c, c:
        c.execute("BEGIN IMMEDIATE")
        if one(c,"SELECT id FROM users LIMIT 1"):return
        g=gymadd(c,{"name":"Power Fitness","owner_name":"Demo Owner","email":"owner@loopveil.demo","phone":"9000000000","location":"Virar West","trial_days":14})
        o=useradd(c,"owner","Demo Owner","owner@loopveil.demo","DemoPass!2026",g)
        r=useradd(c,"reception","Reception","desk@loopveil.demo","DemoPass!2026",g)
        for i,n in enumerate(["Rahul Demo","Priya Demo","Amit Demo","Neha Demo","Rohan Demo"]):
            memberadd(c,g,n,"90000000"+str(i+10))
        pid=uid(); insert(c,"plans",id=pid,gym_id=g,name="Monthly",days=30,fee=150000)
        p2=uid(); insert(c,"plans",id=p2,gym_id=g,name="Quarterly",days=90,fee=400000)
        for i,m in enumerate(rows(c,"SELECT * FROM members WHERE gym_id=? ORDER BY created,id",g)):
            start=add_days(today(),-24-i*3); tid=uid()
            insert(c,"terms",id=tid,gym_id=g,member_id=m["id"],plan_id=pid,name="Monthly",start=start,end=add_days(start,29),fee=150000,created=now())
            record_payment(c,{"id":o,"gym_id":g},scoped(c,"terms",tid,g),{"amount":1500 if i%2==0 else 1000,"method":"UPI","day":start})
            if i<2:insert(c,"visits",id=uid(),gym_id=g,member_id=m["id"],day=today(),at=now(),actor=r,reason="")

class Handler(BaseHTTPRequestHandler):
    server_version="LoopveilStaff/0.2"
    def log_request(self,code="-",size="-"):
        safe_path = security_utils.sanitize_log_line(urlparse(self.path).path)
        safe_addr = security_utils.sanitize_log_line(self.address_string())
        print(f"{safe_addr} {self.command} {safe_path} {code}")
    def _iter_cookies(self, cookie):
        if not cookie:
            return
        if isinstance(cookie, str):
            yield cookie
        else:
            for item in cookie:
                yield from self._iter_cookies(item)
    def response(self,status,body,kind="application/json",cookie=None,filename=None):
        if not isinstance(body,bytes):body=json.dumps(body,ensure_ascii=False).encode()
        self.send_response(status); self.send_header("Content-Type",kind); self.send_header("Content-Length",str(len(body)))
        self.send_header("X-Content-Type-Options","nosniff");self.send_header("Referrer-Policy","no-referrer")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Permissions-Policy","camera=(), microphone=(), geolocation=(), payment=()")
        self.send_header("Cross-Origin-Opener-Policy","same-origin")
        if os.environ.get("LOOPVEIL_HTTPS")=="1":
            self.send_header("Strict-Transport-Security","max-age=31536000; includeSubDomains")
        if status==429:
            self.send_header("Retry-After","60")
        self.send_header("Cache-Control","no-store" if filename or kind=="application/json" or kind.startswith("text/html") else "no-cache")
        style_policy = "'self' 'unsafe-inline'" if (filename and filename.endswith(".html")) else "'self'"
        self.send_header("Content-Security-Policy",f"default-src 'self'; script-src 'self'; style-src {style_policy}; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
        for value in self._iter_cookies(cookie):
            self.send_header("Set-Cookie",value)
        if filename:self.send_header("Content-Disposition",f'attachment; filename="{filename}"')
        self.end_headers(); self.wfile.write(body)
    def auth(self,c,require_csrf=True,allow_unmfa=False,require_mfa_verified=True):
        token=self.cookie("lv_auth")
        tok_digest=digest(token)
        epoch=int(time.time())
        row=one(c,"""SELECT s.token AS session_token, s.expires AS session_expires, s.last_seen_at AS session_last_seen,
            s.csrf_secret AS session_csrf, s.mfa_verified AS session_mfa_verified, s.reauth_until AS session_reauth_until, u.*
            FROM sessions s JOIN users u ON u.id=s.user_id
            WHERE s.token=? AND s.expires>? AND u.active=1""",tok_digest,epoch)
        require(row and row["role"] in STAFF_ROLES and (DEMO_MODE or row["email"] not in DEMO_EMAILS),"Sign in required",401)
        last_seen=int(row.get("session_last_seen") or 0)
        if last_seen and last_seen + SESSION_IDLE_TIMEOUT <= epoch:
            c.execute("DELETE FROM sessions WHERE token=?",(tok_digest,))
            c.commit()
            raise Error("Session expired due to inactivity. Sign in again.",401)
        if self.command not in ("GET","HEAD","OPTIONS") and require_csrf:
            require(security_utils.verify_csrf_token(row.get("session_csrf",""), tok_digest, self.headers.get("X-CSRF-Token","")),
                    "Invalid or missing CSRF token",403)
        if row.get("mfa_enabled") and not row.get("session_mfa_verified") and require_mfa_verified:
            raise Error("Multi-factor authentication verification required",401)
        if mfa_enforced() and row["role"]=="owner" and not row.get("mfa_enabled") and not allow_unmfa:
            raise Error("Multi-factor authentication enrollment required",403)
        if epoch - last_seen >= 60 or last_seen == 0:
            c.execute("UPDATE sessions SET last_seen_at=? WHERE token=?",(epoch, tok_digest))
            if not c.in_transaction:
                c.commit()
        self._last_csrf_token = security_utils.derive_csrf_token(row.get("session_csrf",""), tok_digest)
        gym_timezone(c,row["gym_id"])
        return row
    def readjson(self):
        require(self.headers.get("Content-Type","").split(";")[0]=="application/json","JSON required",415)
        require(self.headers.get("Sec-Fetch-Site","same-origin") in ("same-origin","none"),"Cross-site requests blocked",403)
        origin=self.headers.get("Origin")
        if origin:
            req_path = urlparse(self.path).path
            public_origin = (os.environ.get("LOOPVEIL_PUBLIC_ORIGIN") or "").strip().rstrip("/")
            crm_origin = (os.environ.get("LOOPVEIL_CRM_ORIGIN") or "").strip().rstrip("/")
            if req_path.startswith("/api/crm/"):
                if crm_origin:
                    require(origin == crm_origin, "Origin mismatch", 403)
                else:
                    require(urlparse(origin).netloc == self.headers.get("Host"), "Origin mismatch", 403)
            else:
                if public_origin:
                    require(origin == public_origin, "Origin mismatch", 403)
                else:
                    require(urlparse(origin).netloc == self.headers.get("Host"), "Origin mismatch", 403)
        content_length=self.headers.get("Content-Length","0")
        require(re.fullmatch(r"[0-9]{1,7}",content_length),"Invalid request size",413)
        n=int(content_length)
        require(0<n<=1000000,"Invalid request size",413)
        try: d=json.loads(self.rfile.read(n));require(isinstance(d,dict),"Invalid JSON",400);return d
        except (ValueError,UnicodeError):raise Error("Invalid JSON")
    def client_ip(self):
        peer=self.client_address[0]
        if os.environ.get("LOOPVEIL_TRUST_PROXY")=="1" and ipaddress.ip_address(peer).is_loopback:
            forwarded=self.headers.get("X-Forwarded-For","").split(",")[-1].strip()
            try:
                return str(ipaddress.ip_address(forwarded))
            except ValueError:
                pass
        return peer

    def cookie(self,name):
        return next((part.strip().split("=",1)[1] for part in self.headers.get("Cookie","").split(";")
                     if part.strip().startswith(name+"=")), "")

    def session(self,c,id,reauth=False,mfa_verified=False):
        token=secrets.token_urlsafe(32)
        tok_digest=digest(token)
        csrf_secret=secrets.token_hex(32)
        csrf_tok=security_utils.derive_csrf_token(csrf_secret, tok_digest)
        epoch=int(time.time())
        c.execute("DELETE FROM sessions WHERE token=? OR (user_id=? AND expires<=?)",
                  (digest(self.cookie("lv_auth")),id,epoch))
        insert(c,"sessions",token=tok_digest,user_id=id,expires=epoch+ACCOUNT_TIMEOUT,
               public_id=uid(),started=now(),client=self.headers.get("User-Agent","")[:180],
               reauth_until=epoch+300 if reauth else 0,
               last_seen_at=epoch,csrf_secret=csrf_secret,mfa_verified=1 if mfa_verified else 0)
        self._last_csrf_token = csrf_tok
        return (cookie_value("lv_auth",token,ACCOUNT_TIMEOUT), csrf_cookie_value(csrf_tok,ACCOUNT_TIMEOUT))

    def redirect(self,path,cookies=()):
        self.send_response(303)
        self.send_header("Location",path)
        self.send_header("Cache-Control","no-store")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("X-Frame-Options","DENY")
        self.send_header("Content-Length","0")
        for value in self._iter_cookies(cookies):
            self.send_header("Set-Cookie",value)
        self.end_headers()

    def auth_post(self,c,path,data):
        """Handle account forms and return body, optional cookie and optional outbound mail."""
        cookie=mail=None
        if path=="/api/account/register":
            account_rate(self,"register")
            require(mail_delivery.configured(),"Email registration is unavailable until mail is configured",503)
            name=txt(data,"name")
            email=email_address(data.get("email"))
            secret=new_password(data)
            require(data.get("terms") is True,"Accept the Terms of Service and Privacy Policy",400)
            clear_expired_pending(c)
            require(not reserved_email(c,email),"An account for this email already exists. Sign in to continue.",409)
            account={"id":uid(),"email":email,"name":name,"terms_accepted_at":now(),
                     "stage":"email","created":int(time.time()),"pass":password(secret)}
            insert(c,"pending_accounts",**account)
            audit(c,{"id":account["id"]},"owner_registration_started",account["id"])
            cookie=flow_cookie(c,account["id"])
            mail=issue_email_verification(c,account)
            result={"next":"/verify"}
        elif path in ("/api/account/verify","/api/account/resend","/api/onboarding"):
            onboarding_token=self.cookie("lv_onboard")
            if path=="/api/onboarding" and not onboarding_token and self.cookie("lv_auth"):
                user=self.auth(c)
                completed=one(c,"SELECT 1 FROM pending_accounts WHERE user_id=? AND stage='active'",user["id"])
                require(completed,"Resume your registration from the sign-in page",401)
                return {"next":"/owner"},None,None
            account=pending_account(c,onboarding_token)
            account_rate(self,path,account["id"])
            result={"next":next_onboarding(account)}
            if path=="/api/account/resend":
                require(account["stage"]=="email","Email already verified",409)
                require(mail_delivery.configured(),"Email delivery is unavailable",503)
                mail=issue_email_verification(c,account)
            elif path=="/api/account/verify":
                require(account["stage"]=="email","Email already verified",409)
                token=digest(txt(data,"token",200))
                valid=one(c,"SELECT 1 FROM email_verifications WHERE token=? AND pending_id=? AND expires>?",
                          token,account["id"],int(time.time()))
                require(valid,"Verification link is invalid or expired. Request a fresh link.",400)
                c.execute("DELETE FROM email_verifications WHERE pending_id=?",(account["id"],))
                c.execute("DELETE FROM account_flows WHERE pending_id=?",(account["id"],))
                update(c,"pending_accounts",account["id"],verified_at=now(),stage="setup")
                audit(c,{"id":account["id"]},"owner_email_verified",account["id"])
                cookie=flow_cookie(c,account["id"])
                result={"next":"/setup"}
            elif account["stage"]=="setup":
                require(account["verified_at"],"Verify your email first",403)
                if not account["terms_accepted_at"]:
                    require(data.get("terms") is True,"Accept the Terms of Service and Privacy Policy",400)
                    account["terms_accepted_at"]=now()
                    update(c,"pending_accounts",account["id"],terms_accepted_at=account["terms_accepted_at"])
                details=onboarding_fields(data)
                eligible=os.environ.get("LOOPVEIL_SELF_SERVICE_TRIALS")=="1" and not any(
                    one(c,"SELECT 1 FROM trial_claims WHERE fingerprint=?",key) for key in trial_keys(c,account,details))
                if eligible:
                    identifier=provision_owner(c,account,details)
                    cookie=(self.session(c,identifier),cookie_value("lv_onboard","",0))
                    result={"next":"/owner"}
                else:
                    update(c,"pending_accounts",account["id"],stage="approval",workspace=json.dumps(details))
                    audit(c,{"id":account["id"]},"owner_approval_requested",account["id"])
                    result={"next":"/pending"}
        elif path=="/api/join/send-code":
            account_rate(self,"staff-code")
            require(mail_delivery.configured(),"Staff verification email is unavailable. Contact your gym owner.",503)
            invite=live_invite(c,code=txt(data,"code"))
            account_rate(self,"staff-code-invite",invite["id"])
            prior=one(c,"SELECT issued FROM staff_verifications WHERE invitation_id=?",invite["id"])
            epoch=int(time.time())
            require(not prior or prior["issued"]+60<=epoch,"Wait a minute before requesting another code",429)
            code=f"{secrets.randbelow(100000000):08d}"
            hashed=fingerprint(c,"staff\0"+invite["id"]+"\0"+code)
            c.execute("DELETE FROM staff_verifications WHERE invitation_id=?",(invite["id"],))
            insert(c,"staff_verifications",invitation_id=invite["id"],code=hashed,expires=epoch+900,issued=epoch)
            mail=("send_staff_code",invite["email"],code)
            result={"ok":True}
        elif path=="/api/join":
            account_rate(self,"staff-accept")
            invite=live_invite(c,code=txt(data,"code"))
            secret=new_password(data,confirm=not DEMO_MODE)
            if not DEMO_MODE:
                verify_staff_code(c,self,invite,txt(data,"email_code",8,False))
            identifier=accept_staff(c,invite,password_hash=password(secret),verified=not DEMO_MODE)
            cookie=self.session(c,identifier)
            result={"ok":True}
        elif path=="/api/auth/google/start":
            result,cookie=self.start_google(c,data)
        else:
            allow_unmfa = path in ("/api/account/step-up", "/api/account/mfa/enroll/start", "/api/account/mfa/enroll/confirm")
            user=self.auth(c, allow_unmfa=allow_unmfa)
            result={"ok":True}
            if path=="/api/account/profile":
                edits={"name":txt(data,"name")}
                if "photo" in data:
                    if data.get("photo"):
                        account_rate(self,"upload",user["id"],limit_ip=40,limit_id=20,window_s=300)
                    edits["photo"]=image_value(data,"photo")
                update(c,"users",user["id"],**edits)
                audit(c,user,"profile_updated",user["id"])
            elif path=="/api/account/step-up":
                account_rate(self,"mfa-step-up",user["id"],limit_ip=20,limit_id=8)
                tok_digest=digest(self.cookie("lv_auth"))
                if user.get("mfa_enabled") and (data.get("totp_code") or data.get("recovery_code")):
                    if data.get("totp_code"):
                        secret=mfa_service.decrypt_totp_secret(c,user["mfa_secret_enc"])
                        step=mfa_service.verify_totp_code(secret,txt(data,"totp_code",20),user.get("mfa_last_step",-1))
                        require(step is not None,"Invalid authenticator code",403)
                        update(c,"users",user["id"],mfa_last_step=step)
                    else:
                        ok,rem=mfa_service.consume_recovery_code(user.get("mfa_recovery_hashes","[]"),txt(data,"recovery_code",40))
                        require(ok,"Invalid recovery code",403)
                        update(c,"users",user["id"],mfa_recovery_hashes=rem)
                else:
                    proof=data.get("current_password")
                    require(isinstance(proof,str) and len(proof)<=200 and checkpw(proof,user["pass"]),"Confirm your current password or MFA code",403)
                c.execute("UPDATE sessions SET reauth_until=? WHERE token=?",(int(time.time())+300,tok_digest))
                audit(c,user,"step_up_verified",user["id"])
                result={"ok":True,"reauthenticated":True}
            elif path=="/api/account/mfa/enroll/start":
                if user.get("mfa_enabled"):
                    require_ownership(c,self,user,data)
                secret=mfa_service.generate_totp_secret()
                enc=mfa_service.encrypt_totp_secret(c,secret)
                epoch=int(time.time())
                c.execute("DELETE FROM mfa_challenges WHERE kind='user_enroll' AND purpose=?",(user["id"],))
                enroll_tok=secrets.token_urlsafe(24)
                insert(c,"mfa_challenges",token=digest(enroll_tok),kind="user_enroll",actor_id=enc,
                       purpose=user["id"],attempts=0,expires=epoch+600,created_at=now())
                uri=mfa_service.otpauth_uri(secret,user["email"],"Loopveil Studio")
                result={"enroll_token":enroll_tok,"secret":secret,"otpauth_uri":uri}
            elif path=="/api/account/mfa/enroll/confirm":
                account_rate(self,"mfa-enroll",user["id"],limit_ip=20,limit_id=10)
                enroll_tok=txt(data,"enroll_token",120)
                code=txt(data,"code",20)
                epoch=int(time.time())
                ch=one(c,"SELECT * FROM mfa_challenges WHERE token=? AND kind='user_enroll' AND purpose=? AND expires>? AND attempts<6",
                       digest(enroll_tok),user["id"],epoch)
                require(ch,"MFA enrollment session expired. Start again.",400)
                secret=mfa_service.decrypt_totp_secret(c,ch["actor_id"])
                step=mfa_service.verify_totp_code(secret,code,-1)
                if step is None:
                    c.execute("UPDATE mfa_challenges SET attempts=attempts+1 WHERE token=?",(ch["token"],))
                    c.commit()
                    raise Error("Invalid 6-digit authenticator code",400)
                recovery_plain,recovery_hashes=mfa_service.generate_recovery_codes()
                update(c,"users",user["id"],mfa_enabled=1,mfa_secret_enc=ch["actor_id"],
                       mfa_recovery_hashes=json.dumps(recovery_hashes),mfa_last_step=step,mfa_enrolled_at=now())
                c.execute("DELETE FROM mfa_challenges WHERE token=?",(ch["token"],))
                cookie=self.session(c,user["id"],reauth=True,mfa_verified=True)
                audit(c,user,"mfa_enabled",user["id"])
                result={"ok":True,"mfa_enabled":True,"recovery_codes":recovery_plain,"csrf_token":self._last_csrf_token}
            elif path=="/api/account/mfa/disable":
                require(not (mfa_enforced() and user.get("role")=="owner"),"Multi-factor authentication is mandatory and cannot be disabled",403)
                require(user.get("mfa_enabled"),"MFA is not enabled",400)
                account_rate(self,"mfa-disable",user["id"],limit_ip=15,limit_id=6)
                proof=data.get("current_password")
                require(isinstance(proof,str) and len(proof)<=200 and checkpw(proof,user["pass"]),"Current password is required to disable MFA",403)
                if data.get("recovery_code"):
                    ok,_=mfa_service.consume_recovery_code(user.get("mfa_recovery_hashes","[]"),txt(data,"recovery_code",40))
                    require(ok,"Invalid recovery code",403)
                else:
                    secret=mfa_service.decrypt_totp_secret(c,user["mfa_secret_enc"])
                    step=mfa_service.verify_totp_code(secret,txt(data,"code",20),user.get("mfa_last_step",-1))
                    require(step is not None,"Valid authenticator code required",403)
                update(c,"users",user["id"],mfa_enabled=0,mfa_secret_enc="",mfa_recovery_hashes="[]",mfa_last_step=-1,mfa_enrolled_at=None)
                cookie=self.session(c,user["id"],reauth=True,mfa_verified=False)
                audit(c,user,"mfa_disabled",user["id"])
                result={"ok":True,"mfa_enabled":False,"csrf_token":self._last_csrf_token}
            elif path=="/api/account/mfa/recovery/regenerate":
                require(user.get("mfa_enabled"),"Enable MFA first",400)
                require_ownership(c,self,user,data)
                require_step_up(c,self,user)
                recovery_plain,recovery_hashes=mfa_service.generate_recovery_codes()
                update(c,"users",user["id"],mfa_recovery_hashes=json.dumps(recovery_hashes))
                audit(c,user,"mfa_recovery_regenerated",user["id"])
                result={"ok":True,"recovery_codes":recovery_plain}
            elif path=="/api/account/disconnect-google":
                require(user["pass"],"Set a password before disconnecting Google",409)
                require_ownership(c,self,user,data)
                c.execute("DELETE FROM external_identities WHERE provider='google' AND user_id=?",(user["id"],))
                c.execute("DELETE FROM sessions WHERE user_id=? AND token<>?",(user["id"],digest(self.cookie("lv_auth"))))
                audit(c,user,"google_disconnected",user["id"])
            elif path=="/api/account/revoke-sessions":
                current=digest(self.cookie("lv_auth"))
                identifier=txt(data,"id",100,False)
                if identifier:
                    c.execute("DELETE FROM sessions WHERE public_id=? AND user_id=? AND token<>?",
                              (identifier,user["id"],current))
                else:
                    c.execute("DELETE FROM sessions WHERE user_id=? AND token<>?",(user["id"],current))
                audit(c,user,"sessions_revoked",identifier or user["id"])
            else:
                raise Error("Not found",404)
        return result,cookie,mail

    def start_google(self,c,data):
        config=google_identity.settings()
        require(config,"Google authentication is unavailable on this deployment",503)
        account_rate(self,"google-start")
        purpose=txt(data,"purpose",20)
        require(purpose in ("signin","signup","invite","link","reauth"),"Invalid sign-in action",400)
        user_id=invitation_id=None
        browser_session=self.cookie("lv_auth")
        session_token=digest(browser_session) if browser_session else None
        invitation_proof=False
        if purpose=="invite":
            invitation=live_invite(c,code=txt(data,"code"))
            invitation_id=invitation["id"]
            supplied=txt(data,"email_code",8,False)
            if supplied:
                verify_staff_code(c,self,invitation,supplied)
                invitation_proof=True
        if purpose in ("link","reauth"):
            user=self.auth(c)
            linked=one(c,"SELECT 1 FROM external_identities WHERE user_id=? AND provider='google'",user["id"])
            if purpose=="link":
                require(not linked,"Google is already connected",409)
                require_ownership(c,self,user,data)
            else:
                require(linked,"Connect Google before verifying with it",409)
            user_id=user["id"]
            session_token=digest(self.cookie("lv_auth"))
        epoch=int(time.time())
        state,nonce,verifier,browser=(secrets.token_urlsafe(32) for _ in range(4))
        c.execute("DELETE FROM google_auth_requests WHERE expires<=?",(epoch,))
        insert(c,"google_auth_requests",state=digest(state),browser=digest(browser),nonce=digest(nonce),
               verifier=verifier,purpose=purpose,invitation_id=invitation_id,user_id=user_id,
               session_token=session_token,invitation_email_proof=invitation_proof,expires=epoch+600)
        return {"url":google_identity.authorization_url(config,state,nonce,verifier)},cookie_value(
            "lv_google_browser",browser,600,"Lax",GOOGLE_PATH)

    def google_callback(self,query):
        config=google_identity.settings()
        cleared=cookie_value("lv_google_browser","",0,"Lax",GOOGLE_PATH)
        challenge=None
        try:
            require(config,"unavailable",503)
            account_rate(self,"google-callback")
            state=txt(query,"state",100)
            bound=self.cookie("lv_google_browser")
            require(bound,"expired",400)
            with closing(connect()) as c,c:
                c.execute("BEGIN IMMEDIATE")
                challenge=one(c,"""DELETE FROM google_auth_requests
                    WHERE state=? AND browser=? AND expires>? RETURNING *""",digest(state),digest(bound),int(time.time()))
            require(challenge,"expired",400)
            if "error" in query:
                self.redirect((self.google_return(challenge)+"?auth=cancelled"),(cleared,))
                return
            identity=google_identity.exchange_identity(config,txt(query,"code",4000),challenge["verifier"],challenge["nonce"])
            with closing(connect()) as c,c:
                c.execute("BEGIN IMMEDIATE")
                path,session,mail=self.finish_google(c,challenge,identity)
            if mail:
                method,recipient,token=mail
                try:
                    getattr(mail_delivery,method)(recipient,token)
                except Exception as error:
                    print("Authentication email failed:",type(error).__name__)
                    path="/verify?auth=email_delivery"
            self.redirect(path,(cleared,session) if session else (cleared,))
        except Error as error:
            message=error.msg if error.msg in {"expired","unavailable","link_required","invite_mismatch","revoked","conflict","verify_email","email_unavailable"} else "invalid"
            self.redirect(self.google_return(challenge)+"?auth="+message,(cleared,))
        except Exception as error:
            print("Google authentication failed:",type(error).__name__)
            self.redirect(self.google_return(challenge)+"?auth=invalid",(cleared,))

    def google_return(self,challenge):
        purpose=challenge["purpose"] if challenge else None
        if purpose in ("link","reauth"):
            return "/account"
        if purpose=="invite":
            return "/join"
        if purpose=="signup":
            return "/register"
        return "/"

    def finish_google(self,c,challenge,identity):
        subject=identity["subject"]
        email=email_address(identity["email"])
        linked=one(c,"""SELECT u.* FROM external_identities i JOIN users u ON u.id=i.user_id
                WHERE i.provider='google' AND i.subject=?""",subject)
        purpose=challenge["purpose"]
        if purpose in ("link","reauth"):
            user=one(c,"""SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id
                WHERE s.token=? AND s.user_id=? AND s.expires>? AND u.active=1""",
                challenge["session_token"],challenge["user_id"],int(time.time()))
            require(user and user["role"] in STAFF_ROLES and user["email"] not in DEMO_EMAILS,"expired",401)
            if purpose=="link":
                require(not linked and user["email"]==email,"conflict",409)
                insert(c,"external_identities",provider="google",subject=subject,user_id=user["id"],linked_at=now())
                update(c,"users",user["id"],email_verified_at=user["email_verified_at"] or now())
                audit(c,user,"google_connected",user["id"])
            else:
                require(linked and linked["id"]==user["id"],"conflict",409)
            c.execute("UPDATE sessions SET reauth_until=? WHERE token=?",
                      (int(time.time())+300,challenge["session_token"]))
            return "/account?auth="+("linked" if purpose=="link" else "verified"),None,None
        if purpose=="invite":
            invite=live_invite(c,identifier=challenge["invitation_id"])
            require(email==invite["email"],"invite_mismatch",403)
            require(identity.get("authoritative_email") or challenge["invitation_email_proof"],"verify_email",403)
            require(not linked and not reserved_email(c,email,False),"link_required",409)
            identifier=accept_staff(c,invite,google_subject=subject)
            if challenge["session_token"]:
                c.execute("DELETE FROM sessions WHERE token=?",(challenge["session_token"],))
            return "/owner",self.session(c,identifier),None
        if linked:
            require(linked["active"] and linked["role"] in STAFF_ROLES and linked["email"] not in DEMO_EMAILS,
                    "revoked",403)
            if challenge["session_token"]:
                c.execute("DELETE FROM sessions WHERE token=?",(challenge["session_token"],))
            if linked.get("mfa_enabled"):
                epoch=int(time.time())
                c.execute("DELETE FROM mfa_challenges WHERE actor_id=? AND kind='user' AND purpose='login'",(linked["id"],))
                mfa_tok=secrets.token_urlsafe(32)
                insert(c,"mfa_challenges",token=digest(mfa_tok),kind="user",actor_id=linked["id"],
                       purpose="login",attempts=0,expires=epoch+300,created_at=now())
                audit(c,linked,"google_mfa_challenge",linked["id"])
                return "/signin?mfa=required",cookie_value("lv_mfa_challenge",mfa_tok,300),None
            audit(c,linked,"google_sign_in",linked["id"])
            return "/owner",self.session(c,linked["id"]),None
        require(not reserved_email(c,email,False),"link_required",409)
        clear_expired_pending(c)
        pending=one(c,"SELECT * FROM pending_accounts WHERE google_subject=?",subject)
        if pending:
            return next_onboarding(pending),flow_cookie(c,pending["id"]),None
        require(not reserved_email(c,email),"link_required",409)
        name=identity.get("name")
        name=name.strip()[:200] if isinstance(name,str) and name.strip() else email.split("@")[0]
        confirmed=identity.get("authoritative_email",False)
        require(confirmed or mail_delivery.configured(),"email_unavailable",503)
        pending={"id":uid(),"email":email,"name":name,"google_subject":subject,"verified_at":now() if confirmed else None,
                 "stage":"setup" if confirmed else "email","created":int(time.time())}
        insert(c,"pending_accounts",**pending)
        audit(c,{"id":pending["id"]},"google_registration_started",pending["id"])
        mail=None if confirmed else issue_email_verification(c,pending)
        return next_onboarding(pending),flow_cookie(c,pending["id"]),mail

    def do_GET(self):
        try:
            request=urlparse(self.path)
            path=request.path
            params={key:values[0] for key,values in parse_qs(request.query,max_num_fields=20).items()}
            if path==GOOGLE_PATH:
                self.google_callback(params)
                return
            if path=="/api/public/gym":
                ident=txt(params,"slug",120,False) or txt(params,"workspace",120,False) or txt(params,"gym",120,False)
                require(bool(ident),"Gym identifier required",400)
                with closing(connect()) as c:
                    gym,mapping=app_access.resolve_gym_public(c,ident)
                    require(gym,"Gym not found",404)
                    self.response(200,app_access.public_gym_branding(c,gym,mapping,access))
                return
            if path=="/api/public/gyms":
                with closing(connect()) as c:
                    items=[]
                    for row in rows(c,"SELECT * FROM gyms WHERE enabled=1 ORDER BY name"):
                        m=one(c,"SELECT * FROM gym_integrations WHERE gym_id=?",row["id"])
                        if m and row.get("provisioning_status","Active")=="Active":
                            b=app_access.public_gym_branding(c,row,m,access)
                            if b and b["app_enabled"]:
                                items.append({k:b[k] for k in ("gym_id","slug","workspace_id","name","primary_color","accent","logo","city","entry_url")})
                    self.response(200,{"gyms":items})
                return
            if path.startswith("/api/crm/"):
                with closing(connect()) as c:
                    allow_unmfa = path in ("/api/crm/overview", "/api/crm/mfa/status")
                    op=crm_service.auth_operator(c,self,require_csrf=False,allow_unmfa=allow_unmfa,mfa_enforced=mfa_enforced(),idle_timeout=SESSION_IDLE_TIMEOUT)
                    require(op,"Loopveil operator authentication required",401)
                    res=crm_service.handle_crm_get(c,path,params,op)
                    require(res is not None,"Not found",404)
                    if isinstance(res, dict) and path == "/api/crm/overview":
                        res = {**res, "csrf_token": getattr(self, "_last_csrf_token", ""),
                               "mfa_enforced": mfa_enforced()}
                    self.response(200,res)
                return
            if path=="/api/csrf":
                csrf_tok = self.cookie("lv_csrf")
                self.response(200, {"csrf_token": csrf_tok})
                return
            if path=="/api/account":
                with closing(connect()) as c:
                    self.response(200,account_details(c,self,self.auth(c, require_csrf=False, allow_unmfa=True)))
                return
            if path=="/api/onboarding":
                with closing(connect()) as c:
                    account=pending_account(c,self.cookie("lv_onboard"))
                    self.response(200,{"next":next_onboarding(account),"name":account["name"],"email":account["email"],
                                       "accepted_terms":bool(account["terms_accepted_at"])})
                return
            if path=="/api/workspace":
                with closing(connect()) as c:
                    u=self.auth(c, require_csrf=False, allow_unmfa=True)
                    require_same_gym(u, params=params)
                    mfa_req = bool(mfa_enforced() and u.get("role")=="owner" and not u.get("mfa_enabled"))
                    if mfa_req:
                        gym = one(c,"SELECT id,name,pack FROM gyms WHERE id=?",u["gym_id"])
                        require(gym,"Gym not found",404)
                        ws = {
                            "user": public_user(u),
                            "today": today(),
                            "crm": False,
                            "app_entitled": False,
                            "gym": {"id": gym["id"], "name": gym["name"], "logo": "", "pack": gym["pack"]},
                        }
                    else:
                        ws=workspace(c,u,params.get("view","overview"),params.get("member_id"),params)
                    ws["csrf_token"]=getattr(self,"_last_csrf_token","")
                    ws["mfa_enabled"]=bool(u.get("mfa_enabled"))
                    ws["mfa_required"]=mfa_req
                    self.response(200,ws)
                return
            if path=="/api/members":
                with closing(connect()) as c:
                    u=self.auth(c, require_csrf=False)
                    account_rate(self,"member-search",u["id"],limit_ip=180,limit_id=120,window_s=60)
                    require_same_gym(u, params=params)
                    app_ok,crm_ok=access(one(c,"SELECT * FROM gyms WHERE id=?",u["gym_id"]))
                    require(crm_ok or (app_ok and u["role"]=="owner"),"Gym dashboard not enabled",403)
                    self.response(200,member_directory(c,u,params))
                return
            if path.startswith("/api/members/"):
                member_id=path.rsplit("/",1)[1]
                with closing(connect()) as c:
                    u=self.auth(c);g=u["gym_id"]
                    require_same_gym(u, params=params)
                    app_ok,crm_ok=access(one(c,"SELECT * FROM gyms WHERE id=?",g))
                    require(crm_ok or (app_ok and u["role"]=="owner"),"Gym dashboard not enabled",403)
                    person=scoped(c,"members",member_id,g)
                    self.response(200,{"photo":person["photo"],"app":app_status(c,g,member_id)})
                return
            if path.startswith("/api/receipts/"):
                with closing(connect()) as c:
                    u=self.auth(c)
                    require_same_gym(u, params=params)
                    gym=one(c,"SELECT * FROM gyms WHERE id=?",u["gym_id"])
                    require(access(gym)[1],"Gym dashboard not enabled",403)
                    p=scoped(c,"payments",path.rsplit("/",1)[1],gym["id"])
                    receipt=receipt_document(c,gym,p)
                    self.response(200,receipt,"text/html; charset=utf-8",filename=f"{p['receipt_no']}.html")
                return
            if path.startswith(("/api/import-template/","/api/import-rejected/")):
                key=path.rsplit("/",1)[1]
                with closing(connect()) as c:
                    u=self.auth(c);allowrole(u,"owner");g=u["gym_id"]
                    require_same_gym(u, params=params)
                    require(access(one(c,"SELECT * FROM gyms WHERE id=?",g))[1],"Gym dashboard not enabled",403)
                    if path.startswith("/api/import-template/"):
                        require(key in IMPORT_COLUMNS,"Unknown template",404)
                        output=csv_data([],IMPORT_COLUMNS[key])
                        filename=f"loopveil-{key}-template.csv"
                    else:
                        batch=scoped(c,"import_batches",key,g)
                        rejected=json.loads(batch["rejected_rows"])
                        output=csv_data(rejected,tuple(rejected[0]) if rejected else ("row","reason"))
                        filename="loopveil-rejected-rows.csv"
                    self.response(200,output,"text/csv; charset=utf-8",filename=filename)
                return
            if path.startswith("/api/report-export/"):
                name=path.rsplit("/",1)[1]
                with closing(connect()) as c:
                    u=self.auth(c);allowrole(u,"owner");g=u["gym_id"]
                    account_rate(self,"export",u["id"],limit_ip=60,limit_id=30,window_s=60)
                    require_same_gym(u, params=params)
                    require(access(one(c,"SELECT * FROM gyms WHERE id=?",g))[1],"Gym dashboard not enabled",403)
                    start=date(params,"start");end=date(params,"end")
                    require(start<=end,"Start date must precede the end date",400)
                    records=report_records(c,g,name,start,end)
                    if name=="memberships" and params.get("status"):
                        status=params["status"]
                        require(status in ("Active","Upcoming","Expired"),"Invalid membership status",400)
                        records=[row for row in records if row["status"]==status]
                    with c:
                        audit(c,u,"report_export",f"{name}:{start}:{end}",g)
                    self.response(200,csv_data(records,REPORT_COLUMNS[name]),"text/csv; charset=utf-8",filename=f"loopveil-{name}-{today()}.csv")
                return
            if path.startswith("/api/export/"):
                name=path.rsplit("/",1)[1]
                require(name in EXPORT_COLUMNS,"Unknown export",404)
                with closing(connect()) as c:
                    u=self.auth(c);allowrole(u,"owner");g=u["gym_id"]
                    account_rate(self,"export",u["id"],limit_ip=60,limit_id=30,window_s=60)
                    require_same_gym(u, params=params)
                    require(name=="members" or access(one(c,"SELECT * FROM gyms WHERE id=?",g))[1],"Gym dashboard not enabled",403)
                    records=export_records(c,g,name,params)
                    with c:
                        audit(c,u,"export",name,g)
                    self.response(200,csv_data(records,EXPORT_COLUMNS[name]),"text/csv; charset=utf-8",filename=f"loopveil-{name}-{today()}.csv")
                return
            if path=="/api/data":
                require(DEMO_MODE,"Use the workspace API",404)
                with closing(connect()) as c: self.response(200,data(c,self.auth(c)))
                return
            if path=="/api/health":
                with closing(connect()) as c:
                    demo=DEMO_MODE and bool(one(c,"SELECT id FROM users WHERE email='owner@loopveil.demo'"))
                    health={"status":"ok","password_recovery":mail_delivery.configured(),"demo":demo,
                            "google":bool(google_identity.settings()),"trial_enabled":os.environ.get("LOOPVEIL_SELF_SERVICE_TRIALS")=="1"}
                    if demo:
                        health["demo_accounts"]={key:{"email":key+"@loopveil.demo","password":"DemoPass!2026"}
                                                 for key in ("owner","desk")}
                    self.response(200,health)
                return
            assets={"/forgot":("index.html","text/html; charset=utf-8"),"/reset":("index.html","text/html; charset=utf-8"),"/":("index.html","text/html; charset=utf-8"),"/owner":("index.html","text/html; charset=utf-8"),"/join":("index.html","text/html; charset=utf-8"),"/app.js":("app.js","application/javascript; charset=utf-8"),"/styles.css":("styles.css","text/css; charset=utf-8"),"/sw.js":("sw.js","application/javascript"),"/icon-192.png":("icon-192.png","image/png"),"/icon-512.png":("icon-512.png","image/png")}
            assets.update({route:("index.html","text/html; charset=utf-8") for route in
                           ("/signin","/register","/verify","/setup","/pending","/account","/terms","/privacy")})
            assets["/auth.js"]=("auth.js","application/javascript; charset=utf-8")
            assets["/qr.js"]=("qr.js","application/javascript; charset=utf-8")
            assets.update({
                "/overview/overview.css":("overview/overview.css","text/css; charset=utf-8"),
                "/overview/overview.js":("overview/overview.js","application/javascript; charset=utf-8"),
                "/overview/barlow-condensed-600.woff2":("overview/barlow-condensed-600.woff2","font/woff2"),
            })
            require(path in assets,"Not found",404); f,k=assets[path];self.response(200,(WEB_DIR/f).read_bytes(),k)
        except Error as e:self.response(e.status,{"error":e.msg})
        except PermissionError as e:self.response(403,{"error":str(e)})
        except Exception as e:print("GET error",security_utils.sanitize_log_line(type(e).__name__));self.response(500,{"error":"Unexpected server error"})
    def do_POST(self):
        try:
            path=urlparse(self.path).path;d=self.readjson();cookie=None;mail=None;account_mail=None
            with closing(connect()) as c, c:
                c.execute("BEGIN IMMEDIATE")
                if path=="/api/crm/login":
                    email=email_address(d.get("email"));p=d.get("password")
                    require(isinstance(p,str) and 0<len(p)<=200,"Incorrect email or password",401)
                    account_rate(self,"crm-login",email)
                    op=one(c,"SELECT * FROM crm_operators WHERE email=? AND active=1",email)
                    if not op or not checkpw(p,op["pass"]):
                        raise Error("Incorrect email or password",401)
                    if security_utils.needs_password_rehash(op["pass"]):
                        update(c,"crm_operators",op["id"],**{"pass":password(p)})
                    if op.get("mfa_enabled"):
                        epoch=int(time.time())
                        c.execute("DELETE FROM mfa_challenges WHERE actor_id=? AND kind='crm' AND purpose='login'",(op["id"],))
                        mfa_tok=secrets.token_urlsafe(32)
                        insert(c,"mfa_challenges",token=digest(mfa_tok),kind="crm",actor_id=op["id"],
                               purpose="login",attempts=0,expires=epoch+300,created_at=now())
                        result={"mfa_required":True,"mfa_token":mfa_tok,"methods":["totp","recovery"],
                                "operator":{k:op[k] for k in ("id","name","email")}}
                    else:
                        cookie=crm_service.create_crm_session(c,self,op["id"],cookie_value,csrf_cookie_fn=csrf_cookie_value)
                        audit(c,{"id":op["id"]},"crm_login",op["id"])
                        result={"operator":{k:op[k] for k in ("id","name","email")},
                                "csrf_token":getattr(self,"_last_csrf_token",""),
                                "mfa_enabled":False,
                                "mfa_required":False,
                                "mfa_enrollment_required":bool(mfa_enforced())}
                elif path=="/api/crm/mfa/login":
                    account_rate(self,"crm-mfa-verify",limit_ip=20,limit_id=8)
                    mfa_tok=txt(d,"mfa_token",120)
                    code=txt(d,"code",40)
                    epoch=int(time.time())
                    ch=one(c,"SELECT * FROM mfa_challenges WHERE token=? AND kind='crm' AND purpose='login' AND expires>? AND attempts<6",
                           digest(mfa_tok),epoch)
                    require(ch,"MFA challenge expired or locked. Sign in again.",401)
                    account_rate(self,"crm-mfa-verify-actor",ch["actor_id"],limit_ip=30,limit_id=8)
                    op=one(c,"SELECT * FROM crm_operators WHERE id=? AND active=1",ch["actor_id"])
                    require(op and op.get("mfa_enabled"),"CRM operator unavailable",401)
                    used_recovery=False
                    secret=mfa_service.decrypt_totp_secret(c,op["mfa_secret_enc"])
                    step=mfa_service.verify_totp_code(secret,code,op.get("mfa_last_step",-1))
                    if step is None:
                        ok_rec,rem_hashes=mfa_service.consume_recovery_code(op.get("mfa_recovery_hashes","[]"),code)
                        if not ok_rec:
                            c.execute("UPDATE mfa_challenges SET attempts=attempts+1 WHERE token=?",(ch["token"],))
                            c.commit()
                            raise Error("Invalid verification code",401)
                        update(c,"crm_operators",op["id"],mfa_recovery_hashes=rem_hashes)
                        used_recovery=True
                    else:
                        update(c,"crm_operators",op["id"],mfa_last_step=step)
                    c.execute("DELETE FROM mfa_challenges WHERE token=?",(ch["token"],))
                    cookie=crm_service.create_crm_session(c,self,op["id"],cookie_value,csrf_cookie_fn=csrf_cookie_value,reauth=True,mfa_verified=True)
                    audit(c,{"id":op["id"]},"crm_mfa_login_recovery" if used_recovery else "crm_mfa_login",op["id"])
                    result={"operator":{k:op[k] for k in ("id","name","email")},"csrf_token":getattr(self,"_last_csrf_token",""),"mfa_enabled":True}
                elif path=="/api/crm/logout":
                    op=crm_service.auth_operator(c,self,require_csrf=True,allow_unmfa=True,mfa_enforced=mfa_enforced(),idle_timeout=SESSION_IDLE_TIMEOUT,require_mfa_verified=False)
                    require(op,"Loopveil operator authentication required",401)
                    c.execute("DELETE FROM crm_sessions WHERE token=?",(digest(self.cookie(crm_service.CRM_COOKIE)),))
                    cookie=(cookie_value(crm_service.CRM_COOKIE,"",0), csrf_cookie_value("",0))
                    result={"ok":True}
                elif path.startswith("/api/crm/mfa/"):
                    allow_unmfa_crm = path in ("/api/crm/mfa/enroll/start","/api/crm/mfa/enroll/confirm")
                    op=crm_service.auth_operator(c,self,require_csrf=True,allow_unmfa=allow_unmfa_crm,mfa_enforced=mfa_enforced(),idle_timeout=SESSION_IDLE_TIMEOUT)
                    require(op,"Loopveil operator authentication required",401)
                    result,cookie=crm_service.handle_crm_mfa(c,self,path,d,op,{
                        "Error":Error,"require":require,"txt":txt,"checkpw":checkpw,"digest":digest,"now":now,
                        "audit":audit,"mfa_service":mfa_service,"account_rate":account_rate,
                        "cookie_value":cookie_value,"csrf_cookie_value":csrf_cookie_value,
                        "mfa_enforced":mfa_enforced(),
                    })
                elif path.startswith("/api/crm/"):
                    op=crm_service.auth_operator(c,self,require_csrf=True,allow_unmfa=False,mfa_enforced=mfa_enforced(),idle_timeout=SESSION_IDLE_TIMEOUT)
                    require(op,"Loopveil operator authentication required",401)
                    account_rate(self,"crm-write",op["id"],limit_ip=120,limit_id=60,window_s=60)
                    if d.get("logo"):
                        account_rate(self,"upload",op["id"],limit_ip=40,limit_id=20,window_s=300)
                    result=crm_service.handle_crm_post(c,path,d,op,{
                        "Error":Error,"require":require,"txt":txt,"email_address":email_address,
                        "amount":amount,"integer":integer,"date":date,"image":image_value,
                        "password":password,"audit":audit,"provision_owner":provision_owner,"zone":zone,
                        "access":access,"today":today,"handler":self,
                    })
                elif path.startswith("/api/account/") or path in ("/api/onboarding","/api/join","/api/join/send-code","/api/auth/google/start"):
                    result,cookie,account_mail=self.auth_post(c,path,d)
                elif path=="/api/integration/account-links":
                    master_key = (os.environ.get("LOOPVEIL_MASTER_KEY") or "").strip()
                    auth_hdr = self.headers.get("Authorization", "")
                    auth_ok = bool(len(master_key) >= 32 and hmac.compare_digest(auth_hdr.encode("utf-8"), ("Bearer " + master_key).encode("utf-8")))
                    if not auth_ok and d.get("workspace_id"):
                        auth_ok = opengym_bridge.authorized(txt(d, "workspace_id", 200), auth_hdr)
                    require(auth_ok, "Integration authorization required", 401)
                    result = app_access.account_links_summary(c, txt(d, "account_id", 200), access, zone)
                elif path.startswith("/api/integration/"):
                    require(opengym_bridge.authorized(txt(d,"workspace_id",200),self.headers.get("Authorization","")),
                            "Integration authorization required",401)
                    result=integration_call(c,d,path)
                elif path=="/api/forgot":
                    require(mail_delivery.configured(),"Password recovery is not configured. Contact your gym administrator.",503)
                    email=txt(d,"email",200).lower()
                    eligible=reset_limit(("ip",self.client_ip())) and reset_limit(("email",email))
                    u=one(c,"SELECT * FROM users WHERE email=? AND active=1",email) if eligible else None
                    if u and u["pass"] and u["role"] in STAFF_ROLES and (DEMO_MODE or u["email"] not in DEMO_EMAILS):
                        token=secrets.token_urlsafe(32)
                        c.execute("DELETE FROM password_resets WHERE user_id=? OR expires<=?",(u["id"],int(time.time())))
                        insert(c,"password_resets",token=digest(token),user_id=u["id"],expires=int(time.time())+1800)
                        mail=(u["email"],token)
                    result={"ok":True}
                elif path=="/api/reset":
                    require(reset_limit(("reset",self.client_ip())),"Too many attempts. Try again later.",429)
                    hashed=digest(txt(d,"token",200))
                    u=one(c,"""SELECT u.* FROM password_resets r JOIN users u ON u.id=r.user_id
                        WHERE r.token=? AND r.expires>? AND u.active=1""",hashed,int(time.time()))
                    require(u and u["role"] in STAFF_ROLES,"Reset link is invalid or has expired",400)
                    update(c,"users",u["id"],email_verified_at=u["email_verified_at"] or now())
                    replace_password(c,u,new_password(d,confirm=False))
                    result={"ok":True}
                elif path=="/api/change-password":
                    u=self.auth(c)
                    require_ownership(c,self,u,d)
                    require_step_up(c,self,u)
                    replace_password(c,u,new_password(d,"new_password",confirm=False))
                    cookie=self.session(c,u["id"],mfa_verified=bool(u.get("mfa_enabled"))); result={"ok":True,"csrf_token":self._last_csrf_token}
                elif path=="/api/login":
                    email=email_address(d.get("email"));p=d.get("password")
                    require(isinstance(p,str) and 0<len(p)<=200,"Incorrect email or password",401)
                    account_rate(self,"password-login")
                    key=(self.client_ip(),email)
                    with RATE_LOCK:
                        cutoff=time.time()-600
                        if len(RATE)>=10000:
                            for entry in tuple(RATE):
                                if not RATE[entry] or RATE[entry][-1]<=cutoff:
                                    RATE.pop(entry)
                            require(key in RATE or len(RATE)<10000,"Too many login attempts. Try later.",429)
                        failures=RATE.get(key,[]);failures=[t for t in failures if t>time.time()-600];RATE[key]=failures
                        require(len(failures)<8,"Too many login attempts. Try later.",429)
                    u=one(c,"SELECT * FROM users WHERE email=?",email)
                    pending=one(c,"SELECT * FROM pending_accounts WHERE email=?",email) if not u else None
                    eligible=bool(u and u["active"] and u["role"] in STAFF_ROLES and (DEMO_MODE or email not in DEMO_EMAILS))
                    usable_pending=bool(pending and pending["stage"]!="active"
                        and (pending["stage"]!="email" or pending["created"]+86400>time.time()))
                    saved=u["pass"] if eligible else pending["pass"] if usable_pending else None
                    if not checkpw(p,saved or LOGIN_TIMING_HASH) or not saved:
                        with RATE_LOCK: RATE[key].append(time.time())
                        raise Error("Incorrect email or password",401)
                    with RATE_LOCK: RATE.pop(key,None)
                    if eligible:
                        if security_utils.needs_password_rehash(u["pass"]):
                            update(c,"users",u["id"],**{"pass":password(p)})
                        if u.get("mfa_enabled"):
                            epoch=int(time.time())
                            c.execute("DELETE FROM mfa_challenges WHERE actor_id=? AND kind='user' AND purpose='login'",(u["id"],))
                            mfa_tok=secrets.token_urlsafe(32)
                            insert(c,"mfa_challenges",token=digest(mfa_tok),kind="user",actor_id=u["id"],
                                   purpose="login",attempts=0,expires=epoch+300,created_at=now())
                            result={"mfa_required":True,"mfa_token":mfa_tok,"methods":["totp","recovery"],"user":public_user(u)}
                        else:
                            audit(c,u,"password_sign_in",u["id"])
                            cookie=self.session(c,u["id"])
                            result={"user":public_user(u),"csrf_token":self._last_csrf_token,
                                    "mfa_enabled":False,"mfa_required":False,
                                    "mfa_enrollment_required":bool(mfa_enforced() and u["role"]=="owner")}
                    else:
                        if security_utils.needs_password_rehash(pending["pass"]):
                            update(c,"pending_accounts",pending["id"],**{"pass":password(p)})
                        cookie=flow_cookie(c,pending["id"]); result={"next":next_onboarding(pending)}
                elif path=="/api/login/mfa":
                    account_rate(self,"mfa-verify",limit_ip=20,limit_id=8)
                    mfa_tok=txt(d,"mfa_token",120,False) or self.cookie("lv_mfa_challenge")
                    require(mfa_tok,"MFA challenge expired or locked. Sign in again.",401)
                    code=txt(d,"code",40)
                    epoch=int(time.time())
                    ch=one(c,"SELECT * FROM mfa_challenges WHERE token=? AND kind='user' AND purpose='login' AND expires>? AND attempts<6",
                           digest(mfa_tok),epoch)
                    require(ch,"MFA challenge expired or locked. Sign in again.",401)
                    account_rate(self,"mfa-verify-actor",ch["actor_id"],limit_ip=30,limit_id=8)
                    u=one(c,"SELECT * FROM users WHERE id=? AND active=1",ch["actor_id"])
                    require(u and u["role"] in STAFF_ROLES and u.get("mfa_enabled"),"Account unavailable",401)
                    used_recovery=False
                    secret=mfa_service.decrypt_totp_secret(c,u["mfa_secret_enc"])
                    step=mfa_service.verify_totp_code(secret,code,u.get("mfa_last_step",-1))
                    if step is None:
                        ok_rec,rem_hashes=mfa_service.consume_recovery_code(u.get("mfa_recovery_hashes","[]"),code)
                        if not ok_rec:
                            c.execute("UPDATE mfa_challenges SET attempts=attempts+1 WHERE token=?",(ch["token"],))
                            c.commit()
                            raise Error("Invalid verification code",401)
                        update(c,"users",u["id"],mfa_recovery_hashes=rem_hashes)
                        used_recovery=True
                    else:
                        update(c,"users",u["id"],mfa_last_step=step)
                    c.execute("DELETE FROM mfa_challenges WHERE token=?",(ch["token"],))
                    audit(c,u,"mfa_login_recovery" if used_recovery else "mfa_login_verified",u["id"])
                    cookie=(*self.session(c,u["id"],reauth=True,mfa_verified=True), cookie_value("lv_mfa_challenge","",0))
                    result={"user":public_user(u),"csrf_token":self._last_csrf_token,"mfa_enabled":True}
                elif path=="/api/logout":
                    u=self.auth(c,allow_unmfa=True,require_mfa_verified=False)
                    c.execute("DELETE FROM sessions WHERE user_id=? AND token=?",(u["id"],digest(self.cookie("lv_auth"))))
                    audit(c,u,"sign_out",u["id"])
                    cookie=(cookie_value("lv_auth","",0), csrf_cookie_value("",0))
                    result={"ok":True}
                elif path=="/api/action":
                    u=self.auth(c);a=txt(d,"action",60);req=txt(d,"request_id",100)
                    require_same_gym(u, body=d)
                    app_ok,crm_ok=access(one(c,"SELECT * FROM gyms WHERE id=?",u["gym_id"]))
                    require(crm_ok or (app_ok and u["role"]=="owner" and a in APP_ONLY_OWNER_ACTIONS),"Gym dashboard not enabled",403)
                    require(a in STAFF_ACTIONS,"Action not available in the staff workspace",403)
                    payload=d.get("data",{});require(isinstance(payload,dict),"Invalid payload",400)
                    require_same_gym(u, body=payload)
                    if payload.get("logo") or payload.get("photo"):
                        account_rate(self,"upload",u["id"],limit_ip=40,limit_id=20,window_s=300)
                    if a in ("import_members","import_terms","import_payments"):
                        account_rate(self,"import",u["id"],limit_ip=30,limit_id=20,window_s=300)
                    if a in ("app_invite","app_resend","staff_invite","staff_reissue"):
                        account_rate(self,"invite",u["id"],limit_ip=120,limit_id=60,window_s=60)
                    if a in ("payment","reverse"):
                        account_rate(self,"payment",u["id"],limit_ip=120,limit_id=60,window_s=60)
                    if a in ("staff_invite","staff_reissue","revoke","staff_activate","reverse"):
                        require_step_up(c,self,u)
                    payload_hash=digest(json.dumps(payload,sort_keys=True,separators=(",",":")))
                    old=one(c,"SELECT * FROM requests WHERE user_id=? AND req=?",u["id"],req)
                    require(not old or (old["action"]==a and old["payload_hash"] in (None,payload_hash)),"Request id reused",409)
                    if a=="app_invite":
                        result=app_invite(c,u,req,payload,bool(old))
                        if not old:
                            insert(c,"requests",user_id=u["id"],req=req,action=a,result="{}",payload_hash=payload_hash)
                    elif old:
                        result=json.loads(old["result"])
                        if a in ("staff_invite","staff_reissue"):
                            invite=one(c,"SELECT * FROM invites WHERE id=? AND gym_id=?",result.get("id"),u["gym_id"])
                            require(invite and not invite["used"] and not invite["revoked"] and invite["expires"]>time.time(),
                                    "This invitation is no longer available",409)
                            result["invite"]=staff_invite_code(c,invite["id"])
                    else:
                        result=command(c,u,a,payload)
                        saved={key:value for key,value in result.items() if key!="invite"}
                        insert(c,"requests",user_id=u["id"],req=req,action=a,result=json.dumps(saved),payload_hash=payload_hash)
                else:raise Error("Not found",404)
                c.commit()
            if account_mail:
                method,recipient,token=account_mail
                try:
                    getattr(mail_delivery,method)(recipient,token)
                except Exception as error:
                    print("Authentication email failed:",type(error).__name__)
                    message="Email could not be delivered. Try again shortly."
                    if path=="/api/account/register":
                        result["delivery_error"]=message
                    else:
                        raise Error(message,503)
            if mail and MAIL_GATE.acquire(blocking=False):
                threading.Thread(target=deliver_reset,args=mail,daemon=True).start()
            self.response(200,result,cookie=cookie)
        except Error as e:self.response(e.status,{"error":e.msg})
        except PermissionError as e:self.response(403,{"error":str(e)})
        except sqlite3.IntegrityError as e:print("Integrity",security_utils.sanitize_log_line(type(e).__name__));self.response(409,{"error":"Record conflicts with existing data"})
        except Exception as e:print("POST error",security_utils.sanitize_log_line(type(e).__name__));self.response(500,{"error":"Unexpected server error"})
RATE={}; RESET_RATE={}; RATE_LOCK=threading.Lock(); MAIL_GATE=threading.BoundedSemaphore(8)
LOGIN_TIMING_HASH=password(secrets.token_urlsafe(32))

def deliver_reset(recipient,token):
    try:
        mail_delivery.send_reset(recipient,token)
    except Exception as error:
        print("Password recovery mail failed:",type(error).__name__)
    finally:
        MAIL_GATE.release()

def run_evaluation_once():
    with closing(connect()) as c, c:
        c.execute("BEGIN IMMEDIATE")
        return app_access.run_background_access_evaluation(c, access, zone)


def start_background_evaluator():
    try:
        interval_s = float(os.environ.get("LOOPVEIL_EVAL_INTERVAL_S", "60"))
    except ValueError:
        interval_s = 60.0
    if interval_s <= 0:
        return None
    stop_event = threading.Event()

    def _loop():
        # Immediate recovery sweep on startup, then periodic checks.
        while not stop_event.is_set():
            try:
                run_evaluation_once()
            except Exception as err:
                print("Background access evaluation error:", security_utils.sanitize_log_line(type(err).__name__))
            if stop_event.wait(interval_s):
                break

    t = threading.Thread(target=_loop, name="loopveil-access-eval", daemon=True)
    t.start()
    return stop_event


def main():
    global DB, DEMO_MODE, PRODUCTION_MODE
    parser=argparse.ArgumentParser()
    parser.add_argument("--demo",action="store_true");parser.add_argument("--host",default="127.0.0.1");parser.add_argument("--port",type=int,default=8080);parser.add_argument("--db");parser.add_argument("--init-owner",action="store_true")
    parser.add_argument("--production",action="store_true",help="Require an HTTPS origin and secure cookies")
    parser.add_argument("--map-opengym",nargs=2,metavar=("GYM_ID","WORKSPACE_ID"))
    parser.add_argument("--list-gyms",action="store_true",help="List gyms and openGym workspace mappings")
    parser.add_argument("--approve-owner",metavar="EMAIL",help="Approve a verified owner awaiting workspace access")
    parser.add_argument("--pending-owners",action="store_true",help="List verified owners awaiting approval")
    parser.add_argument("--init-operator",action="store_true",help="Create an internal Loopveil CRM operator account")
    parser.add_argument("--reset-mfa",metavar="EMAIL",help="Audited CLI administrator MFA reset for recovery")
    parser.add_argument("--operator",action="store_true",help="Target a CRM operator account with --reset-mfa")
    parser.add_argument("--evaluate-access",action="store_true",help="Run one background access evaluation sweep and exit")
    a=parser.parse_args()
    if a.production:
        PRODUCTION_MODE = True
        cfg_errors = security_utils.validate_production_config(os.environ, demo_enabled=a.demo)
        if cfg_errors:
            parser.error("; ".join(cfg_errors))
        origin=urlparse(os.environ.get("LOOPVEIL_PUBLIC_ORIGIN",""))
        if not origin.hostname:
            parser.error("Production needs an HTTPS LOOPVEIL_PUBLIC_ORIGIN without a trailing slash")
    if a.db:DB=Path(a.db).resolve()
    init()
    if a.reset_mfa:
        target_email = email_address(a.reset_mfa)
        with closing(connect()) as c, c:
            c.execute("BEGIN IMMEDIATE")
            if a.operator:
                rec = one(c, "SELECT id,email FROM crm_operators WHERE email=?", target_email)
                require(rec, "CRM operator not found", 404)
                update(c, "crm_operators", rec["id"], mfa_enabled=0, mfa_secret_enc="", mfa_recovery_hashes="[]", mfa_last_step=-1, mfa_enrolled_at=None)
                c.execute("DELETE FROM crm_sessions WHERE operator_id=?", (rec["id"],))
                audit(c, {"id": "cli-admin"}, "crm_mfa_admin_reset", rec["id"])
            else:
                rec = one(c, "SELECT id,gym_id,email FROM users WHERE email=?", target_email)
                require(rec, "Staff user not found", 404)
                update(c, "users", rec["id"], mfa_enabled=0, mfa_secret_enc="", mfa_recovery_hashes="[]", mfa_last_step=-1, mfa_enrolled_at=None)
                c.execute("DELETE FROM sessions WHERE user_id=?", (rec["id"],))
                audit(c, {"id": "cli-admin"}, "user_mfa_admin_reset", rec["id"], rec["gym_id"])
        print(f"MFA reset completed and sessions invalidated for {target_email}")
        return
    if a.pending_owners:
        with closing(connect()) as c:
            for row in rows(c,"""SELECT email,name,workspace,google_subject FROM pending_accounts
                WHERE stage='approval' ORDER BY created"""):
                details=json.loads(row["workspace"])
                report={key:details[key] for key in ("phone","location","city","region","country","timezone","estimated_members")}
                repeated=any(one(c,"SELECT 1 FROM trial_claims WHERE fingerprint=?",key) for key in trial_keys(c,row,details))
                print(json.dumps({"email":row["email"],"owner":row["name"],"gym":details["name"],
                                  "previous_trial_match":repeated,**report}))
        return
    if a.approve_owner:
        try:
            with closing(connect()) as c,c:
                c.execute("BEGIN IMMEDIATE")
                pending=one(c,"SELECT * FROM pending_accounts WHERE email=? AND stage='approval'",email_address(a.approve_owner))
                require(pending,"No verified workspace is awaiting approval for that email",404)
                provision_owner(c,pending,json.loads(pending["workspace"]))
            print("Workspace approved. The owner can sign in.")
        except Error as error:
            parser.error(error.msg)
        return
    if a.list_gyms:
        with closing(connect()) as c:
            items=rows(c,"""SELECT g.id,g.name,g.pack,g.enabled,i.workspace_id
                FROM gyms g LEFT JOIN gym_integrations i ON i.gym_id=g.id ORDER BY g.created,g.id""")
            print(json.dumps(items,indent=2))
        return
    if a.map_opengym:
        with closing(connect()) as c, c:
            gym_id, workspace_id = a.map_opengym
            require(one(c,"SELECT id FROM gyms WHERE id=?",gym_id),"Gym not found",404)
            existing = one(c,"SELECT workspace_id FROM gym_integrations WHERE gym_id=?",gym_id)
            require(not existing or existing["workspace_id"]==workspace_id,"Gym already mapped to a different workspace",409)
            if not existing:
                insert(c,"gym_integrations",gym_id=gym_id,workspace_id=workspace_id)
            c.execute("UPDATE gyms SET provisioning_status='Active', provisioned_at=COALESCE(provisioned_at, ?) WHERE id=?",(now(),gym_id))
        return
    if a.init_operator:
        import getpass, sys
        name=input("Operator name: ").strip()
        email=input("Operator email: ").strip().lower()
        pw=getpass.getpass("Operator password (10+ chars): ") if sys.stdin.isatty() else sys.stdin.readline().rstrip("\r\n")
        require(len(pw)>=10,"Password must have at least 10 characters",400)
        with closing(connect()) as c, c:
            c.execute("BEGIN IMMEDIATE")
            crm_service.create_operator(c,name,email,password(pw))
        print("CRM operator created.");return
    DEMO_MODE=a.demo
    if a.demo:demo()
    if a.init_owner:
        import getpass, sys
        gym_name=input("Gym name: ").strip()
        name=input("Owner name: ").strip()
        email=input("Owner email: ").strip().lower()
        pw=getpass.getpass("Owner password (10+ chars): ") if sys.stdin.isatty() else sys.stdin.readline().rstrip("\r\n")
        with closing(connect()) as c, c:
            c.execute("BEGIN IMMEDIATE")
            g=gymadd(c,{"name":gym_name,"owner_name":name,"email":email,"trial_days":14})
            useradd(c,"owner",name,email,pw,g)
        print("Owner created with a 14-day trial.");return
    if a.evaluate_access:
        res = run_evaluation_once()
        print(json.dumps(res))
        return
    if a.demo and a.host not in ("127.0.0.1","localhost"):print("WARNING: demo credentials are public; use only on a trusted test network.")
    stop_eval = start_background_evaluator()
    class _ReuseHTTPServer(ThreadingHTTPServer):
        allow_reuse_address = True
    print(f"Loopveil running at http://{a.host}:{a.port}")
    try:
        _ReuseHTTPServer((a.host,a.port),Handler).serve_forever()
    finally:
        if stop_eval:
            stop_eval.set()
if __name__=="__main__":main()
