"""Additive SQLite migrations for the staff workspace."""

MIGRATIONS = (
    (
        1,
        (
            "ALTER TABLE members ADD COLUMN member_code TEXT",
            "ALTER TABLE members ADD COLUMN joined_on TEXT",
            "ALTER TABLE members ADD COLUMN notes TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE members ADD COLUMN photo TEXT NOT NULL DEFAULT ''",
            "CREATE UNIQUE INDEX member_code_by_gym ON members(gym_id, member_code)",
            """WITH numbered AS (
                SELECT id, row_number() OVER (PARTITION BY gym_id ORDER BY created, id) AS number
                FROM members
            ) UPDATE members SET member_code = (
                SELECT printf('LV%04d', number) FROM numbered WHERE numbered.id = members.id
            ), joined_on = substr(created, 1, 10)""",
            "CREATE TABLE member_sequences (gym_id TEXT PRIMARY KEY REFERENCES gyms(id), next_number INTEGER NOT NULL)",
            """INSERT INTO member_sequences SELECT gym_id, count(*) + 1
                FROM members WHERE gym_id IS NOT NULL GROUP BY gym_id""",
            "ALTER TABLE payments ADD COLUMN receipt_no TEXT",
            "ALTER TABLE payments ADD COLUMN prior_paid INTEGER",
            "CREATE UNIQUE INDEX receipt_by_gym ON payments(gym_id, receipt_no)",
            """UPDATE payments AS p SET receipt_no = 'LV-' || upper(p.id),
                prior_paid = (SELECT coalesce(sum(q.amount), 0) FROM payments q
                    WHERE q.term_id = p.term_id AND (q.created, q.id) < (p.created, p.id)
                    AND (q.reversed_day IS NULL OR q.reversed_day >= substr(p.created, 1, 10)))""",
            """CREATE TABLE password_resets (
                token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
            )""",
            """CREATE TABLE payment_reversals (
                payment_id TEXT PRIMARY KEY REFERENCES payments(id), gym_id TEXT NOT NULL REFERENCES gyms(id),
                actor TEXT REFERENCES users(id), reversed_at TEXT NOT NULL, reason TEXT NOT NULL
            )""",
            """INSERT INTO payment_reversals SELECT id, gym_id, NULL, reversed_day,
                coalesce(reversal_reason, '') FROM payments WHERE reversed_day IS NOT NULL AND gym_id IS NOT NULL""",
            """CREATE TABLE import_batches (
                id TEXT PRIMARY KEY, gym_id TEXT NOT NULL REFERENCES gyms(id), actor TEXT NOT NULL REFERENCES users(id),
                accepted INTEGER NOT NULL, rejected INTEGER NOT NULL, created TEXT NOT NULL
            )""",
            """CREATE TABLE gym_policies (
                gym_id TEXT PRIMARY KEY REFERENCES gyms(id), plan_id TEXT REFERENCES plans(id),
                desk_override INTEGER NOT NULL DEFAULT 0, reminders INTEGER NOT NULL DEFAULT 1
            )""",
        ),
    ),
    (
        2,
        (
            """CREATE TABLE app_invitations (
                token TEXT PRIMARY KEY, gym_id TEXT NOT NULL REFERENCES gyms(id),
                member_id TEXT NOT NULL REFERENCES members(id), expires INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0,
                consumed INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL
            )""",
            """CREATE TABLE app_account_links (
                member_id TEXT PRIMARY KEY REFERENCES members(id), gym_id TEXT NOT NULL REFERENCES gyms(id),
                account_id TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, linked_at TEXT NOT NULL,
                UNIQUE(gym_id, account_id)
            )""",
            """CREATE TABLE gym_integrations (
                gym_id TEXT PRIMARY KEY REFERENCES gyms(id), workspace_id TEXT UNIQUE NOT NULL,
                last_sync TEXT, last_error TEXT
            )""",
            """CREATE TABLE notification_jobs (
                id TEXT PRIMARY KEY, gym_id TEXT NOT NULL REFERENCES gyms(id), member_id TEXT NOT NULL REFERENCES members(id),
                term_id TEXT NOT NULL REFERENCES terms(id), due_on TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
                UNIQUE(term_id, due_on)
            )""",
            "CREATE INDEX app_invitation_member ON app_invitations(gym_id, member_id, created)",
            "CREATE INDEX notification_due ON notification_jobs(gym_id, status, due_on)",
        ),
    ),
    (
        3,
        (
            """CREATE TABLE receipt_sequences (
                gym_id TEXT NOT NULL REFERENCES gyms(id), year TEXT NOT NULL, next_number INTEGER NOT NULL,
                PRIMARY KEY (gym_id, year)
            )""",
        ),
    ),
    (
        4,
        (
            "ALTER TABLE gyms ADD COLUMN timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata'",
            "ALTER TABLE gym_policies ADD COLUMN reminder_days TEXT NOT NULL DEFAULT '[7,3,0]'",
            "ALTER TABLE contacts ADD COLUMN term_id TEXT REFERENCES terms(id)",
            "ALTER TABLE contacts ADD COLUMN resolved_at TEXT",
            "ALTER TABLE requests ADD COLUMN payload_hash TEXT",
            "CREATE TABLE installation_secrets (name TEXT PRIMARY KEY, value BLOB NOT NULL)",
            "INSERT INTO installation_secrets VALUES ('staff_invite',randomblob(32))",
            "UPDATE requests SET result='{}' WHERE action='staff_invite'",
            "ALTER TABLE app_invitations ADD COLUMN claimed_account_id TEXT",
            "ALTER TABLE invites ADD COLUMN revoked INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE import_batches ADD COLUMN rejected_rows TEXT NOT NULL DEFAULT '[]'",
            "CREATE INDEX contact_followup ON contacts(gym_id,member_id,resolved_at,next_day)",
            "CREATE INDEX audit_gym_created ON audit(gym_id,created)",
            "CREATE INDEX payment_term_reversed ON payments(term_id,reversed_day)",
            "CREATE INDEX payment_gym_day ON payments(gym_id,day)",
            "CREATE INDEX payment_gym_reversed ON payments(gym_id,reversed_day)",
            "CREATE INDEX visits_gym_day ON visits(gym_id,day)",
            "CREATE INDEX terms_gym_start ON terms(gym_id,start)",
            """CREATE TABLE imported_records (
                gym_id TEXT NOT NULL REFERENCES gyms(id), kind TEXT NOT NULL,
                external_id TEXT NOT NULL, record_id TEXT NOT NULL, PRIMARY KEY(gym_id,kind,external_id)
            )""",
        ),
    ),
    (
        5,
        (
            "ALTER TABLE users ADD COLUMN email_verified_at TEXT",
            "ALTER TABLE users ADD COLUMN photo TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE users ADD COLUMN terms_version TEXT",
            "ALTER TABLE users ADD COLUMN terms_accepted_at TEXT",
            "ALTER TABLE gyms ADD COLUMN city TEXT",
            "ALTER TABLE gyms ADD COLUMN region TEXT",
            "ALTER TABLE gyms ADD COLUMN country TEXT",
            "ALTER TABLE gyms ADD COLUMN estimated_members INTEGER",
            "ALTER TABLE sessions ADD COLUMN public_id TEXT",
            "ALTER TABLE sessions ADD COLUMN started TEXT",
            "ALTER TABLE sessions ADD COLUMN client TEXT",
            "ALTER TABLE sessions ADD COLUMN reauth_until INTEGER NOT NULL DEFAULT 0",
            "UPDATE sessions SET public_id=lower(hex(randomblob(16))), started=datetime(expires-604800,'unixepoch') WHERE public_id IS NULL",
            "CREATE UNIQUE INDEX session_public_id ON sessions(public_id)",
            "CREATE INDEX session_user_expiry ON sessions(user_id,expires)",
            """CREATE TABLE external_identities (
                provider TEXT NOT NULL CHECK(provider='google'), subject TEXT NOT NULL,
                user_id TEXT NOT NULL REFERENCES users(id), linked_at TEXT NOT NULL,
                PRIMARY KEY(provider,subject), UNIQUE(user_id,provider)
            )""",
            """CREATE TABLE pending_accounts (
                id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL,
                pass TEXT, google_subject TEXT UNIQUE, verified_at TEXT, terms_accepted_at TEXT,
                stage TEXT NOT NULL CHECK(stage IN ('email','setup','approval','active')),
                created INTEGER NOT NULL, workspace TEXT, user_id TEXT REFERENCES users(id)
            )""",
            """CREATE TABLE account_flows (
                token TEXT PRIMARY KEY, pending_id TEXT NOT NULL REFERENCES pending_accounts(id) ON DELETE CASCADE,
                expires INTEGER NOT NULL
            )""",
            """CREATE TABLE email_verifications (
                token TEXT PRIMARY KEY, pending_id TEXT NOT NULL UNIQUE REFERENCES pending_accounts(id) ON DELETE CASCADE,
                expires INTEGER NOT NULL, issued INTEGER NOT NULL
            )""",
            """CREATE TABLE google_auth_requests (
                state TEXT PRIMARY KEY, browser TEXT NOT NULL, nonce TEXT NOT NULL, verifier TEXT NOT NULL,
                purpose TEXT NOT NULL, invitation_id TEXT REFERENCES invites(id), user_id TEXT REFERENCES users(id),
                session_token TEXT, invitation_email_proof INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL
            )""",
            """CREATE TABLE staff_verifications (
                invitation_id TEXT PRIMARY KEY REFERENCES invites(id), code TEXT NOT NULL,
                expires INTEGER NOT NULL, issued INTEGER NOT NULL, failures INTEGER NOT NULL DEFAULT 0
            )""",
            """CREATE TABLE trial_claims (
                fingerprint TEXT PRIMARY KEY, gym_id TEXT NOT NULL REFERENCES gyms(id), issued TEXT NOT NULL
            )""",
        ),
    ),
    (
        6,
        (
            "ALTER TABLE gyms ADD COLUMN slug TEXT",
            "ALTER TABLE gyms ADD COLUMN primary_color TEXT NOT NULL DEFAULT '#0762DA'",
            "ALTER TABLE gyms ADD COLUMN provisioning_status TEXT NOT NULL DEFAULT 'Pending'",
            "ALTER TABLE gyms ADD COLUMN provisioning_error TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE gyms ADD COLUMN provisioned_at TEXT",
            "CREATE UNIQUE INDEX gyms_slug_unique ON gyms(slug)",
            "UPDATE gyms SET primary_color = COALESCE(NULLIF(accent, ''), '#0762DA')",
            """UPDATE gyms SET provisioning_status = CASE
                WHEN enabled = 0 THEN 'Suspended'
                WHEN EXISTS(SELECT 1 FROM gym_integrations gi WHERE gi.gym_id = gyms.id) THEN 'Active'
                ELSE 'Pending'
            END""",
            "ALTER TABLE gym_policies ADD COLUMN allow_desk_invite INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_policies ADD COLUMN allow_desk_access_control INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE gym_policies ADD COLUMN require_owner_approval_on_invite INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE gym_policies ADD COLUMN expiry_access_policy TEXT NOT NULL DEFAULT 'keep_enabled'",
            "ALTER TABLE gym_policies ADD COLUMN expiry_grace_days INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE gym_policies ADD COLUMN invite_expiry_days INTEGER NOT NULL DEFAULT 7",
            "ALTER TABLE gym_policies ADD COLUMN offline_grant_hours INTEGER NOT NULL DEFAULT 24",
            "ALTER TABLE gym_policies ADD COLUMN leaderboard_enabled INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_integrations ADD COLUMN opengym_gym_id TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE gym_integrations ADD COLUMN provisioned_at TEXT",
            "ALTER TABLE app_invitations ADD COLUMN id TEXT",
            "ALTER TABLE app_invitations ADD COLUMN created_by TEXT",
            "ALTER TABLE app_invitations ADD COLUMN intended_email TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_invitations ADD COLUMN intended_phone TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_invitations ADD COLUMN verification_mode TEXT NOT NULL DEFAULT 'auto'",
            "ALTER TABLE app_invitations ADD COLUMN otp_hash TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_invitations ADD COLUMN otp_expires INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE app_invitations ADD COLUMN accepted_at TEXT",
            "ALTER TABLE app_invitations ADD COLUMN revoked_by TEXT",
            "ALTER TABLE app_invitations ADD COLUMN revoked_at TEXT",
            "UPDATE app_invitations SET id = lower(hex(randomblob(16))) WHERE id IS NULL",
            "ALTER TABLE app_account_links ADD COLUMN status TEXT NOT NULL DEFAULT 'enabled'",
            "ALTER TABLE app_account_links ADD COLUMN approval_method TEXT NOT NULL DEFAULT 'invite'",
            "ALTER TABLE app_account_links ADD COLUMN approved_by TEXT",
            "ALTER TABLE app_account_links ADD COLUMN approved_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN status_reason TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN status_changed_by TEXT",
            "ALTER TABLE app_account_links ADD COLUMN status_changed_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN last_verified_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN account_name TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN account_email TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN account_email_verified INTEGER NOT NULL DEFAULT 0",
            """UPDATE app_account_links SET
                status = CASE WHEN active = 1 THEN 'enabled' ELSE 'revoked' END,
                approved_at = linked_at,
                status_changed_at = linked_at""",
            "ALTER TABLE notification_jobs ADD COLUMN channel TEXT NOT NULL DEFAULT 'push'",
            "ALTER TABLE notification_jobs ADD COLUMN attempts INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE notification_jobs ADD COLUMN last_error TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE notification_jobs ADD COLUMN delivered_at TEXT",
            "ALTER TABLE notification_jobs ADD COLUMN acknowledged_at TEXT",
            "ALTER TABLE notification_jobs ADD COLUMN updated_at TEXT",
            "ALTER TABLE subscriptions ADD COLUMN status TEXT NOT NULL DEFAULT 'active'",
            "ALTER TABLE subscriptions ADD COLUMN actor TEXT",
            "ALTER TABLE subscriptions ADD COLUMN notes TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE subscription_charges ADD COLUMN actor TEXT",
            "ALTER TABLE subscription_payments ADD COLUMN actor TEXT",
            """CREATE TABLE IF NOT EXISTS app_access_requests (
                id TEXT PRIMARY KEY,
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                account_id TEXT NOT NULL,
                account_name TEXT NOT NULL DEFAULT '',
                account_email TEXT NOT NULL DEFAULT '',
                account_email_verified INTEGER NOT NULL DEFAULT 0,
                phone TEXT NOT NULL DEFAULT '',
                note TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'pending_approval' CHECK(status IN ('pending_approval','approved','rejected')),
                member_id TEXT REFERENCES members(id),
                reviewed_by TEXT,
                reviewed_at TEXT,
                rejection_reason TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(gym_id, account_id)
            )""",
            "CREATE INDEX IF NOT EXISTS app_req_gym_status ON app_access_requests(gym_id, status, created_at)",
            """CREATE TABLE IF NOT EXISTS app_access_history (
                id TEXT PRIMARY KEY,
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                member_id TEXT REFERENCES members(id),
                account_id TEXT NOT NULL DEFAULT '',
                event TEXT NOT NULL,
                actor TEXT NOT NULL,
                reason TEXT NOT NULL DEFAULT '',
                details TEXT NOT NULL DEFAULT '{}',
                created_at TEXT NOT NULL
            )""",
            "CREATE INDEX IF NOT EXISTS app_hist_gym_member ON app_access_history(gym_id, member_id, created_at)",
            """CREATE TABLE IF NOT EXISTS gym_provisioning_ops (
                id TEXT PRIMARY KEY,
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                workspace_id TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN ('Pending','Provisioning','Active','Failed','Suspended')),
                opengym_gym_id TEXT NOT NULL DEFAULT '',
                actor TEXT NOT NULL,
                error TEXT NOT NULL DEFAULT '',
                attempts INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )""",
            "CREATE INDEX IF NOT EXISTS gym_prov_gym ON gym_provisioning_ops(gym_id, updated_at)",
            """CREATE TABLE IF NOT EXISTS offline_access_grants (
                id TEXT PRIMARY KEY,
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                member_id TEXT NOT NULL REFERENCES members(id),
                account_id TEXT NOT NULL,
                issued_at INTEGER NOT NULL,
                expires_at INTEGER NOT NULL,
                revoked INTEGER NOT NULL DEFAULT 0,
                signature TEXT NOT NULL
            )""",
            "CREATE INDEX IF NOT EXISTS offline_grant_lookup ON offline_access_grants(gym_id, account_id, revoked, expires_at)",
            """CREATE TABLE IF NOT EXISTS leaderboard_prefs (
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                member_id TEXT NOT NULL REFERENCES members(id),
                account_id TEXT NOT NULL,
                opted_in INTEGER NOT NULL DEFAULT 0,
                display_name TEXT NOT NULL DEFAULT '',
                updated_at TEXT NOT NULL,
                PRIMARY KEY(gym_id, member_id)
            )""",
            """CREATE TABLE IF NOT EXISTS leaderboard_events (
                id TEXT PRIMARY KEY,
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                member_id TEXT NOT NULL REFERENCES members(id),
                account_id TEXT NOT NULL,
                workout_id TEXT NOT NULL,
                workout_date TEXT NOT NULL,
                week_start TEXT NOT NULL,
                deleted INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL,
                UNIQUE(gym_id, account_id, workout_id)
            )""",
            "CREATE INDEX IF NOT EXISTS lb_events_week ON leaderboard_events(gym_id, week_start, deleted)",
            """CREATE TABLE IF NOT EXISTS crm_operators (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                pass TEXT NOT NULL,
                active INTEGER NOT NULL DEFAULT 1,
                created TEXT NOT NULL
            )""",
            """CREATE TABLE IF NOT EXISTS crm_sessions (
                token TEXT PRIMARY KEY,
                operator_id TEXT NOT NULL REFERENCES crm_operators(id),
                expires INTEGER NOT NULL,
                public_id TEXT,
                started TEXT,
                client TEXT
            )""",
            """CREATE TABLE IF NOT EXISTS crm_package_settings (
                pack TEXT PRIMARY KEY,
                setup_fee INTEGER NOT NULL,
                monthly_fee INTEGER NOT NULL,
                trial_days INTEGER NOT NULL DEFAULT 14,
                updated_at TEXT NOT NULL
            )""",
            """INSERT OR IGNORE INTO crm_package_settings(pack, setup_fee, monthly_fee, trial_days, updated_at) VALUES
                ('App Only', 900000, 125000, 14, datetime('now')),
                ('CRM Only', 1000000, 150000, 14, datetime('now')),
                ('App + CRM', 1500000, 200000, 14, datetime('now')),
                ('Trial', 0, 0, 14, datetime('now'))""",
        ),
    ),
    (
        7,
        (
            "ALTER TABLE terms ADD COLUMN payment_due_date TEXT",
            "ALTER TABLE terms ADD COLUMN discount_amount INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE terms ADD COLUMN cancelled_at TEXT",
            "ALTER TABLE terms ADD COLUMN cancelled_by TEXT",
            "ALTER TABLE terms ADD COLUMN cancellation_reason TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN suspended_until TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN auto_restricted_reason TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_invitations ADD COLUMN request_id TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE gym_policies ADD COLUMN auto_grant_eligible INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_policies ADD COLUMN auto_restrict_expired INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE gym_policies ADD COLUMN auto_restrict_overdue INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE gym_policies ADD COLUMN payment_grace_days INTEGER NOT NULL DEFAULT 3",
            "ALTER TABLE gym_policies ADD COLUMN allow_partial_payment INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_policies ADD COLUMN auto_restore_on_renewal INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_policies ADD COLUMN auto_restore_on_payment INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_policies ADD COLUMN offline_access_enabled INTEGER NOT NULL DEFAULT 1",
            "ALTER TABLE gym_policies ADD COLUMN member_access_notifications INTEGER NOT NULL DEFAULT 1",
            "UPDATE gym_policies SET auto_restrict_expired = CASE WHEN expiry_access_policy = 'keep_enabled' THEN 0 ELSE 1 END",
            """CREATE TABLE IF NOT EXISTS member_notifications (
                id TEXT PRIMARY KEY,
                gym_id TEXT NOT NULL REFERENCES gyms(id),
                member_id TEXT NOT NULL REFERENCES members(id),
                kind TEXT NOT NULL,
                title TEXT NOT NULL,
                message TEXT NOT NULL,
                read_at TEXT,
                created_at TEXT NOT NULL
            )""",
            "CREATE INDEX IF NOT EXISTS member_notif_lookup ON member_notifications(gym_id, member_id, created_at)",
        ),
    ),
    (
        8,
        (
            "ALTER TABLE app_account_links ADD COLUMN access_reason_code TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN restriction_reason TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN access_granted_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN access_suspended_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN access_revoked_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN access_restored_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN last_evaluated_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN last_access_status TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_account_links ADD COLUMN updated_by TEXT",
            "ALTER TABLE app_account_links ADD COLUMN created_at TEXT",
            "ALTER TABLE app_account_links ADD COLUMN updated_at TEXT",
            """UPDATE app_account_links SET
                created_at = COALESCE(created_at, linked_at),
                updated_at = COALESCE(updated_at, status_changed_at, linked_at),
                access_granted_at = COALESCE(access_granted_at, CASE WHEN active=1 THEN COALESCE(approved_at, linked_at) END),
                access_suspended_at = COALESCE(access_suspended_at, CASE WHEN status='suspended' THEN status_changed_at END),
                access_revoked_at = COALESCE(access_revoked_at, CASE WHEN status='revoked' THEN status_changed_at END),
                restriction_reason = CASE WHEN restriction_reason='' THEN status_reason ELSE restriction_reason END,
                updated_by = COALESCE(updated_by, status_changed_by, approved_by)""",
            "ALTER TABLE app_access_history ADD COLUMN previous_state TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_access_history ADD COLUMN new_state TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_access_history ADD COLUMN reason_code TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE app_access_history ADD COLUMN trigger_event TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE member_notifications ADD COLUMN dedup_key TEXT NOT NULL DEFAULT ''",
            "CREATE INDEX IF NOT EXISTS member_notif_dedup ON member_notifications(gym_id, member_id, dedup_key)",
            "ALTER TABLE gym_policies ADD COLUMN notification_prefs TEXT NOT NULL DEFAULT '{}'",
        ),
    ),
    (
        9,
        (
            "ALTER TABLE gym_policies ADD COLUMN allow_no_membership_access INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE gyms ADD COLUMN custom_pricing INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE subscriptions ADD COLUMN custom_pricing INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE subscription_charges ADD COLUMN subscription_id TEXT",
            "ALTER TABLE subscription_charges ADD COLUMN period_start TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE subscription_charges ADD COLUMN period_end TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE subscription_charges ADD COLUMN idempotency_key TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE subscription_charges ADD COLUMN status TEXT NOT NULL DEFAULT 'posted'",
            "ALTER TABLE subscription_charges ADD COLUMN voided_at TEXT",
            "ALTER TABLE subscription_charges ADD COLUMN voided_by TEXT",
            "ALTER TABLE subscription_charges ADD COLUMN void_reason TEXT NOT NULL DEFAULT ''",
            "CREATE UNIQUE INDEX IF NOT EXISTS sub_charge_idem ON subscription_charges(gym_id, idempotency_key) WHERE idempotency_key <> ''",
            "ALTER TABLE subscription_payments ADD COLUMN status TEXT NOT NULL DEFAULT 'posted'",
            "ALTER TABLE subscription_payments ADD COLUMN idempotency_key TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE subscription_payments ADD COLUMN reversed_at TEXT",
            "ALTER TABLE subscription_payments ADD COLUMN reversed_by TEXT",
            "ALTER TABLE subscription_payments ADD COLUMN reversal_reason TEXT NOT NULL DEFAULT ''",
            "CREATE UNIQUE INDEX IF NOT EXISTS sub_payment_idem ON subscription_payments(gym_id, idempotency_key) WHERE idempotency_key <> ''",
        ),
    ),
    (
        10,
        (
            "ALTER TABLE users ADD COLUMN mfa_enabled INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE users ADD COLUMN mfa_secret_enc TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE users ADD COLUMN mfa_recovery_hashes TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE users ADD COLUMN mfa_last_step INTEGER NOT NULL DEFAULT -1",
            "ALTER TABLE users ADD COLUMN mfa_enrolled_at TEXT",
            "ALTER TABLE crm_operators ADD COLUMN mfa_enabled INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE crm_operators ADD COLUMN mfa_secret_enc TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE crm_operators ADD COLUMN mfa_recovery_hashes TEXT NOT NULL DEFAULT '[]'",
            "ALTER TABLE crm_operators ADD COLUMN mfa_last_step INTEGER NOT NULL DEFAULT -1",
            "ALTER TABLE crm_operators ADD COLUMN mfa_enrolled_at TEXT",
            "ALTER TABLE sessions ADD COLUMN last_seen_at INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE sessions ADD COLUMN csrf_secret TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE sessions ADD COLUMN mfa_verified INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE crm_sessions ADD COLUMN last_seen_at INTEGER NOT NULL DEFAULT 0",
            "ALTER TABLE crm_sessions ADD COLUMN csrf_secret TEXT NOT NULL DEFAULT ''",
            "ALTER TABLE crm_sessions ADD COLUMN mfa_verified INTEGER NOT NULL DEFAULT 0",
            """CREATE TABLE IF NOT EXISTS mfa_challenges (
                token TEXT PRIMARY KEY,
                kind TEXT NOT NULL,
                actor_id TEXT NOT NULL,
                purpose TEXT NOT NULL DEFAULT 'login',
                attempts INTEGER NOT NULL DEFAULT 0,
                expires INTEGER NOT NULL,
                created_at TEXT NOT NULL
            )""",
            "CREATE INDEX IF NOT EXISTS mfa_challenges_exp ON mfa_challenges(expires)",
        ),
    ),
    (
        11,
        (
            "DROP INDEX IF EXISTS sub_charge_idem",
            "CREATE UNIQUE INDEX IF NOT EXISTS sub_charge_idem ON subscription_charges(gym_id, idempotency_key) WHERE idempotency_key <> '' AND COALESCE(status, 'posted') = 'posted'",
        ),
    ),
)


def _slugify_gym(name: str) -> str:
    import re
    base = re.sub(r"[^a-z0-9]+", "", (name or "").lower())
    return (base[:40] if base else "gym")


def _backfill_gym_slugs(connection):
    rows = connection.execute("SELECT id, name, slug FROM gyms ORDER BY created, id").fetchall()
    used = {r[2] for r in rows if r[2]}
    for gid, name, slug in rows:
        if slug:
            continue
        base = _slugify_gym(name)
        candidate = base
        suffix = 2
        while candidate in used:
            candidate = f"{base[:34]}-{suffix}"
            suffix += 1
        used.add(candidate)
        connection.execute("UPDATE gyms SET slug=? WHERE id=?", (candidate, gid))


def migrate(connection):
    connection.execute("BEGIN IMMEDIATE")
    connection.execute("CREATE TABLE IF NOT EXISTS loopveil_migrations (version INTEGER PRIMARY KEY)")
    done = {row[0] for row in connection.execute("SELECT version FROM loopveil_migrations")}
    for version, statements in MIGRATIONS:
        if version in done:
            continue
        for statement in statements:
            connection.execute(statement)
        if version == 6:
            _backfill_gym_slugs(connection)
        connection.execute("INSERT INTO loopveil_migrations VALUES (?)", (version,))
