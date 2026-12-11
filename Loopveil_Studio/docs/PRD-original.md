# Loopveil Gym CRM and Member App PRD

**Version 1.0 | 3 December 2026 | Draft for implementation | Owner: Loopveil product lead | Target release: after full-trial acceptance**

[Product brief](Loopveil_Gym_Product_Brief.md) · [Screen and design specification](DESIGN.md)

## 1. Objective and release scope

Give independent gyms a branded training experience members can use every session and a CRM reception can use to run the gym. The first customer trial includes the complete single-location CRM, Android member app, iPhone-compatible web app and integrations. The proposed trial duration is 14 days. The three paid packs take effect after conversion.

Target users are a gym owner, reception staff, trainers and members. Compare the current gym using DN Gym Management with a newly opening gym. Trial with sample data or an owner-approved import. Direct DN sync, native iOS, payment processing, automated WhatsApp, biometric hardware, member self-check-in and cross-branch access are future scope. Gym announcements and plan freeze/transfer rules require a product decision. Staff attendance, reports, recurring expiry logic, and lead management are release requirements.

**Proposed pilot measures:** Invite activation ≥30% within 14 days, and ≥50% of activated members log a workout during the trial. Count unique members and report raw denominators. Track week-two repeat workouts, leaderboard opt-ins and independent trainer assignments. For CRM, target staff usage on four operating days per full week and reconcile all sampled collection and attendance reports. Record setup/support hours and whether the gym converts to a paid pack. Validate thresholds with the pilot owner.

## 2. Roles

| Role | Scope and permitted actions |
|---|---|
| Loopveil operator | Provision gym, trial and entitlements. Time-limited, logged support access when approved. |
| Owner | Manage staff, plans, settings, reports, exports, imports and reversals across own gym. |
| Reception | Work leads, manage members and renewals, record payments and visits, manage operational follow-ups and member invites. |
| Trainer | View assigned members and manage workout templates and assignments. No financial or unassigned member access. |
| Member | Access own workouts, assignments and permitted CRM summary. Join a gym leaderboard using a chosen display name. |

Enforce roles, gym membership and entitlements on the server. Navigation reflects the same access rules. Trial access grants both products. App Only retains trainer tools, gym identity and workout features. CRM Only retains operational tools. Bundle enables all connected views. Use a single trial entitlement with an explicit UTC expiry. At expiry block new trial actions, retain owner export access for the agreed window and enable the selected paid entitlement without duplicating records. Preserve role checks during conversion. Confirm retention before enrolment.

## 3. Functional requirements and acceptance

All requirements below are mandatory for the full trial. Screen IDs link to DESIGN.md.

| ID | Requirement | Acceptance condition | Screens |
|---|---|---|---|
| CRM-01 | Owner onboarding, role-based login, trial and staff settings | Owner sees trial expiry, can invite and revoke staff, and changes apply to current sessions. Reception cannot export or reverse payments. | C01, C14 |
| CRM-02 | Dashboard and operational queues | Upcoming expiries, dues, collections, visits and lead follow-ups match their filtered detail views in the selected local period. | C02 |
| CRM-03 | Lead pipeline and conversion | Capture name, mobile, source, stage, staff assignee and next action. Stage values New, Contacted, Trial, Won and Lost. Follow-ups can be rescheduled. Repeat conversion returns the original linked member. | C03 |
| CRM-04 | Member directory and profile | Search by name and normalized phone, view terms, payments, attendance and trainer, and archive without erasing history. Owner can review shared numbers and suspected duplicates. | C04, C05 |
| CRM-05 | Plans, terms and renewals | Create plan templates, quote a fee, preview dates and activate. Early renewal starts the day after the current term ends. Concurrent submissions cannot create overlapping terms. | C05, C06, C07 |
| CRM-06 | Payments and dues | Record amount, method, date and optional internal reference. Partial receipts reduce balance. Duplicate retries are idempotent. Owner reverses a payment once, with a reason and updated reports. | C08 |
| CRM-07 | Attendance | Search member and record visit. Show validity before recording. Duplicate submit creates one visit. Expired access requires a permitted override and reason. | C09 |
| CRM-08 | Renewal follow-ups | View upcoming and overdue rows and last contact. Open a WhatsApp draft when eligible, then log a result separately. Renewal closes obsolete tasks without marking unsent drafts as sent. | C10 |
| CRM-09 | Reports and data operations | Owner sees collections, expiry/renewal and attendance breakdowns. Import previews errors and row matches. Commit approved rows once. Exports respect gym and filters. | C11, C12 |
| CRM-10 | Gym-level configuration and audit | Owner changes branding, timezone, notification policy and staff roles. Owner can review record-level important actions by date and actor. | C14 |
| APP-01 | Gym invitation and account connection | Expiring single-use invitation links only the intended account and gym. Provisioned Android and iPhone web resolve to the same member identity. Revoke and recovery scenarios pass. | A01, A08 |
| APP-02 | Personal routines and workouts | Member can create, edit, start and complete a routine. An offline completion syncs once when reconnected. History remains visible after an assignment changes. | A02, A03, A04, A05 |
| APP-03 | Trainer assignment and editable import | Trainer can send a versioned routine to an assigned member. Import retries produce one personal copy per assignment version. Personal edits preserve the trainer original. Trainer revisions surface as optional imports. | C13, A03 |
| APP-04 | Workout reminders | Member can choose time and opt out. Schedule against workout plan and suppress when a workout was already logged where completion status is available. Surface permission recovery instructions. | A02, A08 |
| APP-05 | Leaderboard | Opt-in gym-specific board, one score per completed workout day by local time, including offline logs after sync. Delete/retract removed completions and remove opted-out participants. | A06 |
| INT-01 | Member status and payment history | Immediately after CRM commit the next successful refresh shows authoritative dates and cleared payment fields. Members only get their own linked records. | A07 |
| INT-02 | Renewal reminders | Show in-app notices for active expiring terms and push to eligible subscribed devices at proposed 7/3/0 day offsets. Renewal suppresses already queued obsolete messages. Changing preferences cancels future deliveries. | C10, C14, A07, A08 |

## 4. Domain rules

- Treat term start and expiry as inclusive local dates. For N days, expiry = start + N − 1. A new term following a currently active term begins on the day after expiry. For a lapsed term, start defaults to today's local date. Owners can define future terms with no overlap. Plan edits apply only to new terms.
- Use integer paise and INR. Valid payment amounts are positive and cannot exceed the open term balance under the trial rules. A reversal preserves the original event, records actor/time/reason, and adjusts collections on the reversal date. The member-safe projection marks a reversed receipt accordingly and exposes no UPI handles, references, method or staff notes.
- Normalize phone values for search, and use stable IDs for identity. Shared numbers never automatically merge records. Treat ambiguous import matches as unresolved. Import sessions validate and show counts before committing accepted rows. Report applied and rejected rows after commit.
- Record UTC timestamps, gym-local dates for visits and reports, and the attendance override reason. Front-desk visits are independent from logged workouts. Proposed leaderboard week runs Monday through Sunday. Tie ranks share position. A completed workout counts once per member and local day after server confirmation.
- Recommend one in-app notice per term and offset with one push per active device subscription per notice. Before sending, confirm current term, gym entitlement, member status and opt-in. Track retries separately from notification identity. Avoid monetary or personal information in lock-screen push content.

## 5. Proposed technical stack

| Layer | Technology and rationale |
|---|---|
| Staff web | React, TypeScript, Vite, React Router, TanStack Query and CSS variables. Use server filtering and paginated lists. Validate forms and API inputs with shared schemas. |
| Member web and Android | Pinned openGym fork using its existing React UI, routine logic, local state, offline merge, web build and Capacitor Android shell. Add gym navigation and API adapter. |
| CRM API and workers | Node.js LTS, TypeScript and Fastify. Use REST with versioned routes and schema validation. Build scheduled and retryable jobs against a Postgres outbox. |
| Identity | Proposed Supabase Auth for gym product accounts. A server-side bridge maps a verified product identity to one openGym profile and issues or redeems a scoped pairing grant using an adapter in the fork. |
| Persistence | Supabase Postgres for gym records, entitlements, role mappings, and scheduled jobs. Keep upstream training storage for the technical spike. Validate durable volumes and recovery for the trial, with a documented migration path before increasing capacity. |
| Media and notifications | Object storage/CDN for cleared assets. Reuse upstream native Android alarms and web reminders for workouts. Use FCM for Android renewal push and Web Push for the web app, subject to device testing. |
| Build and hosting | Containerise APIs, worker and openGym service. Serve static sites over HTTPS. CI runs lint, unit, integration and browser tests and packages a signed Android build for approved distribution. Use separate environments and secrets. |

The proposed stack is an implementation decision to validate during the technical spike. openGym's documented storage is a revisioned training document per profile with offline merge. Prove the account bridge and sync contract before depending on them. Store gym enrolment and CRM records in a separate service and review the AGPL boundary and media rights at the selected revision. Do not assume upstream Android standalone accounts already provide the shared identity. [openGym architecture](https://github.com/DuarteSantos8/openGym/blob/main/docs/ARCHITECTURE.md) · [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)

## 6. Architecture and integration

```mermaid
flowchart TD
  Staff["Staff CRM web"] --> API["Loopveil CRM API"]
  Member["Member web and Android"] --> API
  Member --> Training["openGym training service"]
  API --> DB["Postgres and outbox"]
  API --> Training
  Training --> API
  Training --> Store["Training profile storage"]
  DB --> Worker["Reminder and projection worker"]
  Worker --> Push["Web Push and FCM"]
```

**Ownership and session flow.** The CRM service verifies gym identity and entitlements. It owns a stable mapping of authenticated user to gym member and training profile. The member app exchanges a short-lived, one-time grant for a scoped training session with secure transport and platform-appropriate storage. The training service validates the profile and active gym access for connected operations. Support account removal and recovery on both surfaces. Reject ambiguous links and make re-linking owner-approved and audited.

**Trainer flow.** Store versioned templates and assignments in the CRM service using the pinned routine schema. Present an assigned version to the member through a private API. Import into the training profile using the existing sync path, with an assignment/recipient/version import identity so retries and merges preserve one copy. Test compatibility with exercise IDs and custom equipment.

**Leaderboard flow.** Derive complete, changed and deleted workout events from accepted training state. Use upstream workout events where they cover the contract. Add a durable revision-based projection or reconciliation task for missing updates. Ingest with authenticated service calls, unique profile/workout/revision keys and replay protection. Keep a minimal projection with workout ID, member ID, local date and status. Workout detail stays in training storage. Verify event completeness by rebuilding scores against stored workouts.

**Renewal flow.** In one transaction insert the term, close obsolete follow-ups, enqueue scheduling updates and audit the actor. The member API reads authoritative CRM state. A worker claims due outbox items with transactional locking, deduplicates retries, and rechecks term and preferences before delivery. Keep in-app notices as the durable fallback. Retain delivery outcome without assuming push was read.

### Logical data model

| Domain | Entities and integrity |
|---|---|
| Tenancy | gyms, user profiles, staff roles, member links, invites, entitlements, audit events. Gym ID scopes every business record. Use tenant-scoped foreign keys and unique indexes. |
| Front desk | leads, follow-ups, members, plans, membership terms, payments, reversals and visits. Enforce non-overlap per member, positive amounts and one reversal per payment. |
| Operations | import batches and rows, export metadata, contact outcomes and gym settings. Never rerun an applied batch on retry. |
| Coaching | trainer/member assignments, workout templates and versions, member routine assignments, and training profile mapping. |
| Engagement | workout projections, leaderboard opt-ins, reminder rules, device subscriptions, notifications and outbox jobs. |

### Initial REST contracts

| Interface | Operations and checks |
|---|---|
| /v1/staff | gym context, staff roles, plans, reports and settings. Enforce per-action permission. |
| /v1/leads and /v1/members | list, search, add, update, archive, convert and access profile history. Return filtered results and cursors. |
| /v1/members/{id}/terms and /v1/payments | preview, activate/renew, record and reverse. Require idempotency keys and return 409 on conflicts. |
| /v1/attendance, /v1/follow-ups, /v1/imports | check in, log contact, preview and commit spreadsheets. Exports run under owner scope. |
| /v1/templates and /v1/assignments | create version, assign and read own assignments. Enforce trainer relationship. |
| /v1/me | membership, permitted payment history, leaderboard opt-in, reminders, device tokens and training grant. |
| /internal/training-events | authenticated service ingestion for accepted revisions, changes and deletions. |

Return stable error codes, field-level validation, request IDs and consistent 401/403/404/409/422 handling. Use validated filters and server-owned tenancy context. Publish route contracts and fixture payloads before integration.

## 7. Quality, privacy and operations

- **Access and privacy:** Validate role and gym at API layer and enforce Postgres row policies on exposed tables. Use least-privilege service roles. Keep media and exports private when appropriate. Keep financial fields off logs and analytics. Define retention, access revocation, export and deletion with the pilot gym.
- **Performance targets:** Test with an illustrative 500 members per gym and five concurrent staff users. Target p95 under two seconds for common CRM list/detail requests in pilot conditions. Set delivery and sync targets after device tests. Record first-paint and errors on real devices.
- **Reliability:** Transactional payment and renewal writes, repeat-safe imports, background retry and dead-letter review, daily backup target and staging restore drill. Verify both CRM and training stores before trial. Use audit history for reversals, role changes, imports, exports and support access.
- **Compatibility:** Proposed test matrix includes current desktop Chrome and Edge, Safari on the pilot iPhone, installed iPhone web app, and signed Android build on representative devices. Verify push opt-in and denied cases. CRM writes require connectivity. Preserve drafts on safe recoverable failures.
- **Observability:** Report error rate, sync failures, pending jobs, reminder outcomes, import rejections and time since successful backup. Define who receives alerts and handles pilot support.
- **Accessibility:** Target WCAG 2.2 AA for web. Test keyboard-only CRM flows, zoom and reflow, screen-reader labels, non-colour status and visible focus. See DESIGN.md for UI checks.

## 8. Implementation and release gates

| Order | Work package | Exit gate |
|---|---|---|
| 1 | Pin fork, clear assets, prototype Android/iPhone sync, choose account bridge and environments | Same identity and offline workout round-trip verified. Commercial media/source treatment documented. |
| 2 | Build tenant schema, authentication, authorization, import preview and gym provisioning | Two-gym access tests pass and trial entitlement transitions work. |
| 3 | Build complete CRM modules, transactional rules, reports and audit | End-to-end journey passes with sample import and reconciled report totals. |
| 4 | Brand member app, build invites, trainer handoff, leaderboard and workout reminders | Member app workflows pass on Android and installed iPhone web. Can run in parallel with core CRM after identity contracts settle. |
| 5 | Connect membership and payment views, expiry reminders, and entitlements | Renewal changes member status, clears old follow-ups and suppresses outdated reminders. |
| 6 | Run data, device, accessibility, backup and user acceptance checks. Launch full trial | Owner signs off. No release-blocking data loss, privilege leak, payment inconsistency or broken workflow. |
| 7 | Convert trial to selected pack and review metrics | Conversion preserves eligible records and access behaviour matches the selected pack. |

**Acceptance walkthrough:** Import sample records. Log in as receptionist, create a lead, convert it, sell a term, record two partial payments, check in the member and pre-renew. Log in as owner, reverse one payment and reconcile collections, dues and visits. As trainer, assign a plan. As member, accept it, edit a copy, log offline, reconnect and verify a single leaderboard point on both surfaces. Confirm the member receives only safe payment fields and an old expiry notification never sends after renewal. Repeat sensitive actions using another gym and an expired trial.

**Open decisions:** Trial length and data retention, plan freeze and grace periods, announcements, package caps, supported OS versions, media rights and selected upstream revision, hosting capacity, identity approach after the spike, launch date and named approvers.

## References

- [Atlassian PRD guidance](https://www.atlassian.com/agile/product-management/requirements/) for goals, assumptions, prioritised requirements and scope.
- [C4 model](https://c4model.com/) for system and container boundaries.
- [openGym mobile guide](https://github.com/DuarteSantos8/openGym/blob/main/docs/MOBILE.md) and [asset notices](https://github.com/DuarteSantos8/openGym/blob/main/NOTICE.md).
