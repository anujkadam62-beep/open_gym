# LOOPVEIL AUTOMATION

### Multi-Tenant Gym Management SaaS & White-Label Fitness Platform

Loopveil is an integrated software platform designed for gym businesses, combining gym management, subscription management, member access control and a white-label fitness application within a single multi-tenant architecture.

The platform allows Loopveil to manage multiple gym businesses while providing each gym with its own independent workspace, branding, members, financial records and fitness application.

**One platform. Multiple gyms. Independent workspaces. Centralised management.**

---

## Table of Contents

1. [Platform Overview](#1-platform-overview)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack](#3-technology-stack)
4. [Project Structure](#4-project-structure)
5. [Business Model](#5-business-model)
6. [Core Features](#6-core-features)
7. [System Workflow](#7-system-workflow)
8. [Access Control](#8-access-control)
9. [Security](#9-security)
10. [Installation and Setup](#10-installation-and-setup)
11. [How to Run](#11-how-to-run)
12. [Mobile Application](#12-mobile-application)
13. [Database and Maintenance](#13-database-and-maintenance)
14. [Testing and Project Status](#14-testing-and-project-status)
15. [Production Deployment](#15-production-deployment)
16. [Licensing](#16-licensing)

---

## 1. Platform Overview

Loopveil consists of three interconnected applications and a shared backend infrastructure.

| Application | Purpose | Port |
|---|---|---:|
| Loopveil Internal CRM | Manage gym clients, software subscriptions and platform operations | 8095 |
| Loopveil Studio | Gym owner and receptionist management dashboard | 8090 |
| Member Fitness App | White-label workouts, fitness tracking and membership services | 8081 |
| API Gateway | Central API routing and backend communication | 8000 |

### User hierarchy

- **Loopveil Operator:** Manages gym businesses and software subscriptions.
- **Gym Owner:** Manages gym operations, members, payments, staff and application permissions.
- **Receptionist:** Performs authorised front-desk operations.
- **Gym Member:** Uses the fitness application through an authorised gym membership.

Each authentication domain maintains independent credentials, sessions and permissions.

---

## 2. System Architecture

### 2.1 Complete technical architecture

```mermaid
flowchart TD
    subgraph Clients["Application Layer"]
        CRM["Loopveil Internal CRM<br/>Port 8095"]
        Studio["Loopveil Studio<br/>Port 8090"]
        Web["Member Web / PWA<br/>Port 8081"]
        Mobile["Android Application<br/>Capacitor"]
    end

    subgraph Edge["Application Servers"]
        CP["CRM Server"]
        SP["Studio Server"]
        FP["Fitness Web Server"]
    end

    CRM --> CP
    Studio --> SP
    Web --> FP

    CP --> GW
    SP --> GW
    FP --> GW
    Mobile -->|"Configured HTTPS API"| GW

    GW["Shared API Gateway<br/>Port 8000"]

    subgraph Backend["Private Backend Services"]
        Python["Python Business Backend"]
        Node["Node.js Fitness Backend"]
        Access["Member Access Engine"]
        Billing["Subscription & Billing"]
        Bridge["openGym Integration Bridge"]
    end

    GW --> Python
    GW --> Node

    Python --> Access
    Python --> Billing
    Python --> Bridge

    Node <-->|"Authenticated Integration"| Bridge

    subgraph Storage["Protected Data Layer"]
        SQL[("SQLite Database")]
        JSON[("Fitness JSON Storage")]
    end

    Python --> SQL
    Access --> SQL
    Billing --> SQL
    Node --> JSON
```

### 2.2 Architecture responsibilities

| Component | Responsibility |
|---|---|
| `start_platform.py` | Starts and supervises the complete platform |
| `gateway.py` | Routes API requests and manages private backend processes |
| `server.py` | Gym management, authentication, payments and business APIs |
| `crm_service.py` | Internal CRM, subscriptions and software billing |
| `app_access.py` | Member permissions, eligibility and automatic restrictions |
| `opengym_bridge.py` | Gym provisioning and integration with the fitness backend |
| `openGym/api/server.js` | Fitness authentication, workouts and application APIs |
| `openGym/api/loopveil.js` | Gym account linking, synchronisation and entitlement checks |
| `migrations.py` | Version-controlled database schema migrations |
| `security_utils.py` | Shared application security utilities |
| `mfa_service.py` | Multifactor authentication and recovery |

### 2.3 Multi-tenant business architecture

```mermaid
flowchart TD
    LV["Loopveil Automation"]
    CRM["Internal CRM"]

    LV --> CRM

    CRM --> A["Gym A Workspace"]
    CRM --> B["Gym B Workspace"]
    CRM --> C["Gym C Workspace"]

    A --> AO["Gym A Owner & Staff"]
    B --> BO["Gym B Owner & Staff"]
    C --> CO["Gym C Owner & Staff"]

    AO --> AM["Gym A Members"]
    BO --> BM["Gym B Members"]
    CO --> CM["Gym C Members"]

    AM --> AA["Gym A Branded App"]
    BM --> BA["Gym B Branded App"]
    CM --> CA["Gym C Branded App"]
```

All gym businesses share the same maintained platform, but their business records and permissions are logically isolated.

Gym branding is dynamically resolved using:

`/gym/<slug>`

Examples:

- `/gym/powerfitness`
- `/gym/ironhouse`
- `/gym/zone1`

A separate backend or application codebase is not required for every gym.

---

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Business backend | Python 3.10+ |
| Fitness backend | Node.js |
| Gym dashboard | JavaScript ES Modules, HTML, CSS |
| Internal CRM | JavaScript ES Modules, HTML, CSS |
| Fitness frontend | React 19, Vite 8 |
| State management | Zustand |
| Business database | SQLite |
| Fitness storage | JSON-based persistence |
| Android | Capacitor 8, Gradle, Java 21 |
| iPhone | Progressive Web Application |
| Authentication | Secure sessions, WebAuthn, Google OIDC |
| Password security | Argon2id, scrypt |
| Multifactor authentication | TOTP |
| Testing | unittest, Node.js Test Runner, Vitest, Playwright |
| Security scanning | Bandit, dependency auditing |
| Development | GitHub Codespaces |

---

## 4. Project Structure

```text
open_gym/
├── README.md
├── SECURITY.md
├── .env.example
├── .gitignore
├── start_platform.py
├── start_platform.sh
│
├── .github/
│   └── workflows/
│
├── Loopveil_CRM/
│   ├── serve_crm.py
│   └── web/
│
├── Loopveil_Studio/
│   ├── serve_web.py
│   ├── web/
│   ├── docs/
│   └── tests/
│
├── loopveil-backend/
│   ├── server.py
│   ├── gateway.py
│   ├── migrations.py
│   ├── app_access.py
│   ├── crm_service.py
│   ├── opengym_bridge.py
│   ├── security_utils.py
│   ├── mfa_service.py
│   ├── backup.py
│   ├── serve_opengym.py
│   ├── requirements.txt
│   └── data/
│
└── openGym/
    ├── api/
    ├── catalogue/
    ├── data/
    ├── docs/
    └── frontend/
        ├── src/
        ├── public/
        ├── android/
        └── package.json
```

Runtime databases, environment secrets, private keys, dependency directories and generated builds must not be committed or included in source distribution archives.

---

## 5. Business Model

Loopveil provides subscription-based software services to gym businesses.

| Package | Setup Fee | Monthly Fee | Gym CRM | Fitness App |
|---|---:|---:|---|---|
| Trial | ₹0 | ₹0 | Included | Included |
| App Only | ₹9,000 | ₹1,250 | Limited | Included |
| CRM Only | ₹10,000 | ₹1,500 | Full | Not included |
| App + CRM | ₹15,000 | ₹2,000 | Full | Included |

The default trial duration is 14 days. Prices and negotiated customer fees are configurable through Internal CRM.

### Revenue structure

```mermaid
flowchart LR
    M["Gym Members"] -->|"Membership Fees"| G["Gym Business"]
    G -->|"Software Setup & Subscription Fees"| L["Loopveil Automation"]
```

Gym membership revenue and Loopveil software subscription revenue are managed independently.

---

## 6. Core Features

### Loopveil Internal CRM

- Gym client onboarding and provisioning.
- Software package management.
- Trial and paid subscription management.
- Recurring revenue and outstanding dues tracking.
- Custom pricing and package upgrades.
- Billing ledger, advance credits, reversals and refunds.
- Gym suspension and reactivation.
- Operator support notes.
- Multifactor authentication.

### Loopveil Studio

| Module | Functionality |
|---|---|
| Dashboard | Business overview and key performance indicators |
| Members | Registration, profiles and membership management |
| Member App Access | Invitations, approvals, suspension, revocation and restoration |
| Plans | Membership pricing and duration |
| Payments & Dues | Payment collection, balances and receipts |
| Attendance | Member check-ins and attendance history |
| Renewals | Upcoming and expired membership follow-ups |
| Reports | Business and financial reports |
| Settings | Branding, staff, security and access policies |

Additional functionality includes CSV imports and exports, invitation QR codes and access audit history.

### Member Fitness Application

- Catalogue of over 5,600 exercises.
- Custom workout plans and routines.
- Workout tracking and completion.
- Exercise history and fitness statistics.
- Body measurements and progress tracking.
- Membership and payment history.
- Weekly gym leaderboard.
- Membership and access notifications.
- Dynamic gym branding.
- Android and PWA support.
- Configurable offline access.

---

## 7. System Workflow

### 7.1 Gym onboarding

```mermaid
flowchart TD
    A["Loopveil Operator Signs In"] --> B["Create Gym Client"]
    B --> C["Select Software Package"]
    C --> D["Create Gym Owner Account"]
    D --> E["Provision Gym Workspace"]
    E --> F["Configure Branding & Subscription"]
    F --> G["Gym Owner Signs In"]
    G --> H["Gym Dashboard Ready"]
```

The Internal CRM creates the gym profile and initial owner account. The owner does not need to register another gym.

Self-service owner registration is also supported through the configured verification and approval workflow.

### 7.2 Member onboarding and application access

```mermaid
sequenceDiagram
    participant Owner as Gym Owner
    participant LV as Loopveil Backend
    participant Member as Gym Member
    participant App as Fitness Application

    Owner->>LV: Register member
    Owner->>LV: Activate membership and record payment
    Owner->>LV: Generate invitation link or QR
    LV-->>Owner: Secure invitation
    Owner->>Member: Share invitation
    Member->>App: Open gym-branded link
    Member->>App: Create account or sign in
    App->>LV: Verify invitation and link account
    LV->>LV: Evaluate membership and permissions
    LV-->>App: Return access decision
    App-->>Member: Grant access or display restriction
```

Members may also request access directly through the gym-specific application entry page.

Invitation verification and approval depend on the gym's configured policies.

### 7.3 Data synchronisation

The Python backend manages gym membership and financial records. The Node.js backend manages personal fitness accounts and workout data.

The integration bridge synchronises:

- Gym-account relationships.
- Member application permissions.
- Membership records.
- Payment history.
- Notifications.
- Weekly leaderboard activity.

Workspace-scoped authentication protects server-to-server integration requests.

---

## 8. Access Control

Loopveil uses a two-layer authorisation system.

**Layer A — Platform access**

Loopveil controls whether a gym has an active software subscription and the required package entitlement.

**Layer B — Member access**

The gym owner controls whether individual members are authorised to use the commercial fitness application.

```mermaid
flowchart TD
    A["Member Opens Fitness App"] --> B{"Authenticated?"}
    B -->|No| X["Access Restricted"]
    B -->|Yes| C{"Gym Account Linked?"}
    C -->|No| X
    C -->|Yes| D{"Gym Subscription & Package Valid?"}
    D -->|No| X
    D -->|Yes| E{"Member Access Approved?"}
    E -->|No| X
    E -->|Yes| F{"Manually Revoked or Suspended?"}
    F -->|Yes| X
    F -->|No| G{"Membership & Payment Policies Satisfied?"}
    G -->|No| X
    G -->|Yes| H["Fitness Access Granted"]
```

### Access enforcement rules

- Guest and personal-mode bypasses are disabled in commercial mode.
- Manual revocation takes precedence over automatic restoration.
- Membership expiry and overdue payment restrictions follow configured policies and grace periods.
- Revocation preserves the underlying gym-account relationship and personal workout history.
- Restoring access is designed to reconnect the original gym without requiring another invitation.
- Multiple authorised gym relationships remain independent.
- Signed offline grants provide limited offline access when enabled.

A fully disconnected device cannot receive immediate revocation. Access remains bounded by the applicable offline grant expiry or online revalidation.

---

## 9. Security

The current implementation documentation reports the following security controls.

| Security Area | Protection |
|---|---|
| SQL injection | Parameterised queries and allowlisted SQL identifiers |
| XSS | Output encoding, safe DOM rendering and CSP |
| CSRF | Session-bound tokens and trusted-origin validation |
| BOLA / IDOR | Server-side resource ownership verification |
| Authorisation | Role-based access control and tenant-scoped permissions |
| File uploads | Type, signature, size and image validation |
| Passwords | Argon2id and scrypt hashing |
| MFA | TOTP, recovery codes and step-up authentication |
| Sessions | HttpOnly cookies, expiration and session isolation |
| Token storage | Secure browser cookies and native Keystore/Keychain storage |
| Rate limiting | Authentication and API request throttling |
| CORS | Explicit trusted-origin configuration |
| SSRF | Outbound destination validation |
| Secrets | Server-side environment configuration |
| Logging | Sensitive token and credential redaction |
| CSV security | Spreadsheet formula injection protection |
| Transport | HTTPS and security response headers |
| Backups | Encrypted SQLite backup support |

### Tenant isolation

SQLite does not provide native PostgreSQL-style Row-Level Security.

Loopveil implements application-level tenant isolation through authenticated gym context, scoped queries, role checks and database constraints.

External payment webhook verification is currently not applicable because no external payment webhook integration is documented.

Security controls require continued regression testing and independent review before commercial release.

---

## 10. Installation and Setup

### Prerequisites

- Python 3.10 or later.
- A compatible Node.js version, preferably Node.js 22 or 24.
- npm and Git.
- SQLite.
- Java 21 and Android SDK for Android builds.

Run the following commands from the project root.

### Install Python dependencies

```bash
python3 -m pip install -r loopveil-backend/requirements.txt
```

Optional Google authentication dependencies:

```bash
python3 -m pip install -r loopveil-backend/requirements-auth.txt
```

### Install Node.js dependencies

```bash
npm --prefix openGym/api ci
npm --prefix openGym/frontend ci
```

### Build the fitness application

```bash
VITE_LOOPVEIL_COMMERCIAL=1 npm --prefix openGym/frontend run build
```

### Configure environment variables

Create `.env` only if it does not already exist:

```bash
test -f .env || cp .env.example .env
chmod 600 .env
```

Configure the required values using `.env.example`.

| Variable | Purpose |
|---|---|
| `LOOPVEIL_MASTER_KEY` | Private platform master secret |
| `LOOPVEIL_PUBLIC_ORIGIN` | Gym dashboard origin |
| `LOOPVEIL_CRM_ORIGIN` | Internal CRM origin |
| `OPENGYM_PUBLIC_ORIGIN` | Fitness application origin |
| `LOOPVEIL_OPENGYM_JOIN_URL` | Member invitation URL |
| `ORIGIN` | openGym authentication origin |
| `RP_ID` | WebAuthn relying-party hostname |
| `LOOPVEIL_HTTPS` | Production HTTPS enforcement |
| `LOOPVEIL_REQUIRE_MFA` | Mandatory privileged-account MFA |
| `LOOPVEIL_COMMERCIAL` | Commercial access enforcement |
| `ALLOW_GUEST` | Guest-access configuration |
| `LOOPVEIL_SMTP_*` | Email verification and delivery |

Production commercial deployments require guest access to be disabled.

Never commit `.env` or private credentials. Do not regenerate an existing master key without following a planned key-rotation procedure.

---

## 11. How to Run

### 11.1 Start the complete platform

```bash
cd /workspaces/open_gym

python3 start_platform.py
```

This launches all four platform services.

### 11.2 Create the first CRM operator

For a new installation without an existing operator:

```bash
python3 loopveil-backend/server.py \
  --db loopveil-backend/data/loopveil.db \
  --init-operator
```

Enter the operator name, email and password when prompted.

Use the same database and secret configuration as the running platform.

Create gym clients and their owner accounts through Internal CRM.

### 11.3 Application URLs

| Application | Local URL |
|---|---|
| Internal CRM | http://127.0.0.1:8095 |
| Gym Owner Dashboard | http://127.0.0.1:8090 |
| Member Fitness App | http://127.0.0.1:8081 |
| API Gateway | http://127.0.0.1:8000 |

Gym-specific member entry:

`http://127.0.0.1:8081/gym/<slug>`

### 11.4 GitHub Codespaces configuration

Configure the forwarded HTTPS origins before starting the platform.

```bash
cd /workspaces/open_gym

export LOOPVEIL_HTTPS=1

export LOOPVEIL_PUBLIC_ORIGIN="https://${CODESPACE_NAME}-8090.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"

export LOOPVEIL_CRM_ORIGIN="https://${CODESPACE_NAME}-8095.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"

export OPENGYM_PUBLIC_ORIGIN="https://${CODESPACE_NAME}-8081.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"

export ORIGIN="$OPENGYM_PUBLIC_ORIGIN"
export RP_ID="${OPENGYM_PUBLIC_ORIGIN#https://}"
export LOOPVEIL_OPENGYM_JOIN_URL="${OPENGYM_PUBLIC_ORIGIN}/gym-link"

python3 start_platform.py
```

Ensure the effective `.env` configuration matches these origins. Enable trusted-proxy settings only for an appropriately configured trusted reverse proxy.

Open the required service through the Codespaces **Ports** tab. Keep development ports private.

### 11.5 Useful administration commands

```bash
# List available CLI options
python3 loopveil-backend/server.py --help

# List gym workspaces
python3 loopveil-backend/server.py --list-gyms

# List pending owner registrations
python3 loopveil-backend/server.py --pending-owners

# Run member access evaluation
python3 loopveil-backend/server.py --evaluate-access

# Check gateway health
curl -s http://127.0.0.1:8000/api/health
```

To stop the platform, press `Ctrl+C` in its running terminal.

---

## 12. Mobile Application

### Android APK

Application package:

`com.loopveil.app`

Build the Android application:

```bash
cd openGym/frontend

VITE_LOOPVEIL_COMMERCIAL=1 VITE_MOBILE=1 npm run build

npx cap sync android

JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 \
  ./android/gradlew -p android assembleSideloadDebug
```

Expected APK location:

```text
openGym/frontend/android/app/build/outputs/apk/sideload/debug/app-sideload-debug.apk
```

Restore the commercial web build after generating native assets:

```bash
VITE_LOOPVEIL_COMMERCIAL=1 npm run build
```

Release builds require secure signing configuration. Production signing keys must remain private.

### iPhone / PWA

1. Open the gym-specific HTTPS application URL in Safari.
2. Tap Share.
3. Select Add to Home Screen.
4. Launch the installed application.
5. Sign in and complete gym account linking.

The application uses dynamic gym branding and gym-specific PWA manifests.

---

## 13. Database and Maintenance

### Database architecture

| Storage | Data |
|---|---|
| `loopveil.db` | Gyms, staff, subscriptions, members, payments, permissions and audit records |
| `db.json` | Personal fitness accounts and authentication data |
| `state-<uid>.json` | Personal workouts, routines and fitness history |
| `loopveil.json` | Gym-account relationships and integration state |

### Database locations

```text
loopveil-backend/data/loopveil.db
openGym/data/
```

Database migrations are automatically applied during startup. The documented schema includes migrations 1–11.

### Encrypted database backup

```bash
mkdir -p loopveil-backend/backups
chmod 700 loopveil-backend/backups

python3 loopveil-backend/backup.py \
  loopveil-backend/data/loopveil.db \
  loopveil-backend/backups/loopveil-$(date +%Y%m%d-%H%M%S).sqlite.enc \
  --encrypt
```

The SQLite backup does not replace a backup of the separate openGym fitness storage.

Preserve both storage systems and their required encryption keys.

### Recovery and maintenance

- Stop services before restoring production data.
- Verify backup integrity before recovery.
- Use the backup utility's documented restore options.
- Preserve existing databases and audit history.
- Securely rotate compromised credentials.
- Use the authorised `--reset-mfa` CLI procedure for privileged-account recovery.

Inspect backup utility options with:

```bash
python3 loopveil-backend/backup.py --help
```

---

## 14. Testing and Project Status

### Reported automated verification results

| Test Suite | Result |
|---|---|
| Python and Playwright | 39 passed, 1 skipped |
| Node.js API security | 88 passed |
| Frontend Vitest | 41 passed |
| Bandit static analysis | 0 high, 18 medium, 13 low findings |
| Commercial web build | Successful |
| Dependency vulnerability audit | Blocked by registry connectivity |
| Latest Android build | Blocked by read-only Gradle filesystem |

**Total reported automated tests passed: 168.**

These results are from the implementation report and must be reconfirmed against the current release.

### Run regression tests

```bash
python3 -m unittest discover \
  -s Loopveil_Studio/tests \
  -t Loopveil_Studio/tests -v
```

```bash
node --test openGym/api/test/loopveil.test.js \
  openGym/api/test/server-login-csrf.test.js \
  openGym/api/test/server-config-session.test.js \
  openGym/api/test/openapi-routes.test.js \
  openGym/api/test/server-cors.test.js \
  openGym/api/test/rate-limit.test.js \
  openGym/api/test/server-tokens.test.js \
  openGym/api/test/server-recovery.test.js \
  openGym/api/test/server-media.test.js \
  openGym/api/test/server-email.test.js
```

```bash
npx --prefix openGym/frontend vitest run \
  src/lib/mobile.remote-file.test.js \
  src/store/useStore.mobile-remote.test.jsx \
  src/views/GymLink.MyGym.test.jsx \
  src/lib/android-backup.test.js
```

### Security scans

```bash
bandit -r loopveil-backend Loopveil_Studio Loopveil_CRM \
  start_platform.py -x Loopveil_Studio/tests -ll -f txt

npm --prefix openGym/api audit
npm --prefix openGym/frontend audit
```

### Previously identified issues

The implementation report marks the following corrections as completed:

| Issue | Reported Correction |
|---|---|
| Guest-mode access bypass | Commercial access enforcement |
| Workout access after revocation | Protected application routes and APIs |
| Gym connection lost after restoration | Persistent relationship reconciliation |
| Missing gym branding | Pre-login dynamic branding |
| Access without valid membership | Membership eligibility enforcement |
| Duplicate subscription charges | Idempotent billing operations |
| Incorrect package pricing | Configured pricing and upgrade adjustments |
| Technical identifiers exposed | User-friendly onboarding information |
| Invitation bypass after revocation | Invitation restrictions |
| Incorrect integration sync status | Synchronisation status tracking |
| Weekly leaderboard issues | Gym-scoped event and ranking corrections |
| Excess payment handling | Advance credit and financial adjustments |

### Remaining release requirements

- Complete online dependency vulnerability audits.
- Review remaining static-analysis findings.
- Rebuild and test the latest Android APK.
- Test Android and iPhone on physical devices.
- Verify live Google authentication with its optional dependencies.
- Verify production email delivery.
- Restrict Android cleartext HTTP and user-added CA support for commercial-only releases.
- Retest revocation, restoration and leaderboard functionality on the deployed platform.
- Evaluate external malware scanning requirements.

**The platform must not be considered fully security-certified or production-ready solely on the basis of automated test results.**

---

## 15. Production Deployment

Recommended deployment architecture:

```mermaid
flowchart TD
    U["Users & Mobile Applications"] --> HTTPS["HTTPS / TLS Reverse Proxy"]
    HTTPS --> WEB["Loopveil Application Servers"]
    WEB --> GW["Private API Gateway"]
    GW --> PY["Python Backend"]
    GW --> JS["Node.js Backend"]
    PY --> DB[("Protected SQLite Database")]
    JS --> FS[("Protected Fitness Storage")]
    DB --> BK["Encrypted Off-Site Backups"]
    FS --> BK
```

### Production requirements

- Configure exact HTTPS application origins.
- Use strong, persistent server-side secrets.
- Enable mandatory MFA for operators and gym owners.
- Disable demo credentials and guest access.
- Restrict direct access to private backend services.
- Configure SMTP and optional Google OIDC.
- Maintain secure database and runtime file permissions.
- Schedule encrypted backups.
- Monitor application errors and security events.
- Complete dependency and release verification.

Start the production platform behind a trusted TLS reverse proxy:

```bash
python3 start_platform.py --production --host 127.0.0.1
```

### Troubleshooting

| Error | Recommended Check |
|---|---|
| Origin mismatch | Verify exact configured HTTPS origins |
| Incorrect email or password | Verify the correct authentication domain and credentials |
| Google login unavailable | Configure Google OIDC dependencies and credentials |
| Email not configured | Configure SMTP settings |
| Gym access unavailable | Verify backend connectivity and integration credentials |
| No gym linked yet | Verify account relationship and synchronisation |
| Android build failure | Check Java, Android SDK and Gradle permissions |

---

## 16. Licensing

Loopveil incorporates openGym, which is licensed under the GNU Affero General Public License v3.0.

Preserve all required upstream source-code notices and licensing obligations.

- openGym attribution: [openGym/NOTICE.md](openGym/NOTICE.md)
- Upstream notices: [Loopveil_Studio/docs/openGym-NOTICE.md](Loopveil_Studio/docs/openGym-NOTICE.md)
- Exercise media is separately licensed by Gym visual and must not be redistributed commercially without appropriate permission.
- Third-party components include MuscleMap, shadcn/ui and lean-qr.

---

### Project Identity

**Developed by Loopveil Automation**

Multi-Tenant SaaS | Gym Management | White-Label Fitness | Secure Business Automation