# Loopveil Multi-Tenant Platform — Changelog

## v1.0.0 — Multi-Tenant White-Label SaaS Platform Release

### Product A — Loopveil Gym Dashboard (`Loopveil_Studio`)
- Preserved clean Owner & Front Desk/Receptionist UX (exact 2 login roles, 8 primary navigation views, 4 overview KPI cards).
- Implemented full Member App Access lifecycle controls (`Create app invitation`, `Invite with options` using recipient email verification / OTP / owner approval / auto, `Pending Requests` queue approve/reject, `Suspend`, `Restore`, `Revoke`, `Reassign`, `Resend`, offline QR SVG code sharing via bundled `lean-qr`, WhatsApp/email copy share).
- Added dedicated streamlined owner mode for `App Only` gyms while retaining full CRM & ledger capabilities for `CRM Only` / `App + CRM`.
- Extended `Settings` with dynamic white-label preview (`/gym/<slug>` entry URL, primary colour, logo, timezone), member access policies (`allow_expired_app_access`, offline access window, auto-approve email match, leaderboard opt-in toggle), and live openGym workspace provisioning status & retry controls.

### Product B — Loopveil Fitness Application (`openGym`)
- Added dynamic `/gym/<slug>` and `?gym=<slug>` white-label branding (`GET /api/gym/brand`, `GET /api/gyms/public`), WCAG-safe dynamic accent & contrast variables, and dynamic per-gym Web App Manifest (`/api/gym/<slug>/manifest.webmanifest`) for iPhone/Android PWA installation.
- Enforced strict architectural separation between personal authentication accounts (`openGym`), gym member records (`Loopveil`), and per-gym application access (`app_account_links`, `app_access_requests`).
- Implemented Method A (invitation claim with optional email match / OTP verification) and Method B (direct gym access request + reception approval) flows plus multi-gym isolation and independent revocation.
- Implemented server-enforced app access gate (`/api/my-gym/gate`) covering `pending_approval`, `suspended`, `revoked`, `rejected`, `membership_expired`, `subscription_unavailable`, and 24-hour signed offline grant verification with monotonic clock-rollback checks.
- Extended `openGym/api/trainers/org-store.js` & `ops.js` for idempotent Loopveil gym provisioning (`provisionGymExternal`), member sync/revocation (`syncLoopveilMember`), and member-modified routine preservation when trainers assign updated routine versions.
- Added verified email OTP endpoints (`/api/account/email/verify/send`, `/api/account/email/verify/confirm`) and automatic Google OIDC provider configuration (`OPENGYM_GOOGLE_CLIENT_ID`/`LOOPVEIL_GOOGLE_CLIENT_ID`).
- Added gym-scoped Weekly Leaderboard (opt-in, Monday–Sunday points capped at 7, tied ranks) and in-app renewal notifications with acknowledgement in `MyGym.jsx`.
- Configured Loopveil Android identity (`com.loopveil.app`, `"Loopveil"`), custom `loopveil://` & App Link filters, release signing environment support, and `appUrlOpen` deep-link handling.

### Product C — Loopveil Internal CRM (`Loopveil_CRM`)
- Built standalone internal operator application (`Loopveil_CRM/serve_crm.py` on `:8095`) backed by `loopveil-backend/crm_service.py` with isolated operator auth (`lv_crm_auth`, `--init-operator` CLI).
- Implemented Business Overview KPIs (Total Gyms, Active Paid, Trials, MRR, Setup Fees, Outstanding Dues), Gym Client provisioning & retry workflow (`Pending`/`Provisioning`/`Active`/`Failed`/`Suspended`), pending owner registration approvals, branding & timezone updates, package pricing catalog (`Trial`, `App Only`, `CRM Only`, `App + CRM`), billing charges/payments ledger, and support notes.

### Platform & Security Infrastructure
- Added unified multi-service launcher (`start_platform.py` / `start_platform.sh`) starting Gateway (`:8000`), Studio (`:8090`), openGym Web/PWA (`:8081`), and Internal CRM (`:8095`).
- Added `.gitignore`, `.env.example`, and `Loopveil_Studio/docs/SECURITY-AND-LICENSING.md` (covering AGPLv3 compliance, secret management, and tenant isolation).
