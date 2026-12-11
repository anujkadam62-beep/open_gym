# Security Policy — Loopveil Automation Platform

## Reporting a Vulnerability

If you discover a security issue in Loopveil (`Loopveil_CRM`, `Loopveil_Studio`, `loopveil-backend`, or `openGym` integrations):

1. **Do not** disclose exploit details or credentials publicly.
2. Report findings privately to the security engineering contact with:
   - Affected component (`Loopveil_CRM`, `Loopveil_Studio`, `loopveil-backend`, `openGym/api`, `openGym/frontend`).
   - Exact reproduction steps using an isolated test environment (never test against live customer gyms).
   - Impact assessment (tenant isolation, authentication, billing integrity, etc.).
3. Acknowledge receipt within 48 hours and remediate critical/high vulnerabilities prior to release.

## Core Security Controls

- **Separate Authentication Domains:** CRM operators (`lv_crm_auth`), gym staff (`lv_auth`), and fitness members (`__Host-gymsid` / `gymsid`) use distinct session tables, cookies, and authorization paths.
- **Commercial Access Control:** Commercial deployments (`LOOPVEIL_COMMERCIAL=1`, `ALLOW_GUEST=0`) enforce membership, payment, package, and owner permission state transitions server-side before returning commercial fitness data.
- **Cryptographic Storage:** Staff and operator credentials use Argon2id (`argon2-cffi`); MFA TOTP secrets are encrypted at rest via HMAC-SHA256 CTR+EtM; session cookies and recovery codes are stored only as cryptographic digests.
- **Transport & Browser Hardening:** Strict Content Security Policy (`script-src 'self'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, session-bound CSRF validation (`X-CSRF-Token`), and HTTPS HSTS enforcement in `--production` mode.

## Security Incident Response

If unauthorized access, credential leakage, or suspicious cross-tenant activity is suspected:
1. **Contain:** Revoke compromised sessions (`DELETE FROM sessions` / `DELETE FROM crm_sessions`), disable affected accounts, or suspend affected gym workspaces in Loopveil CRM.
2. **Rotate Secrets:** Rotate `LOOPVEIL_MASTER_KEY`, per-workspace bridge keys, OAuth client secrets, and SMTP credentials following [README.md — Database & Maintenance](README.md#11-database--maintenance).
3. **Investigate & Reconcile:** Inspect `audit`, `app_access_history`, and redacted gateway/API logs; run `python3 loopveil-backend/server.py --evaluate-access` to re-sync member entitlements.
4. **Recover:** Restore integrity-checked backups per [README.md — Database & Maintenance](README.md#11-database--maintenance) if data tampering occurred.
