# Loopveil Gym CRM and Member App Design Specification

**Version 1.0 | 3 December 2026 | Draft for design and engineering**

[Product brief](Loopveil_Gym_Product_Brief.md) · [Requirements and architecture](PRD.md)

## 1. Design direction

Prioritise speed and trustworthy records at reception. Staff should be able to search a member, check membership validity and perform the next action with minimal navigation. Give trainers a short path from a routine template to a member assignment. On the member app, make today's workout the primary action and keep finance and renewal details in Membership.

Use the existing openGym training experience as the starting point for workout screens. Add a gym-branded member shell and a distinct Loopveil staff interface. The full connected CRM and app are accessible in trial. Navigation adapts by role and paid pack. Screen specifications below include layout and interaction details for implementation.

## 2. Layout and visual system

| Element | Proposed specification |
|---|---|
| Staff colour | Navy text and navigation `#0A1B46`, primary action `#0762DA`, white surface `#FEFEFE`, light grey workspace `#F5F7FB`. Verify contrast after theme implementation. |
| Member branding | Gym logo, name and accent from gym settings. Choose a contrast-safe action colour when the supplied accent fails. Use the logo and gym name in install guidance and set per-gym web metadata where supported. |
| Typography | Inter with system fallback. Page heading 28/36, section heading 20/28, body 14/21 on CRM and 16/24 on member app. Align tabular numerals for balances. |
| Spacing and sizing | Use a 4 px base grid, 24 px desktop page padding, 16 px phone padding and 16–24 px card gaps. Aim for 44 px touch controls. Use 8 px corners for fields and 12 px for cards. |
| Responsive shell | At 1200 px and above, 232 px staff sidebar, header with gym, search and account, workspace with main content plus optional 360 px drawer. Below 1024 px collapse nav. Below 768 px use a menu, stack filters and put primary row details on cards. Keep finance tables scrollable with the member label visible and a detail view. |
| App navigation | Mobile tabs: Today, Plan, Progress, Leaderboard and Profile. Under Profile show Membership when entitled. Surface expiry on Today when relevant. Respect Android and iPhone safe areas. |
| States and copy | Label status with text and icon or colour. Show date as “3 Dec 2026”, currency as “₹2,000.00” for payments, and local times with zone when relevant. Use action labels such as “Record payment” and “Renew membership”. Keep outcome, error and confirmation messages close to the action. |

Staff nav order is Dashboard, Leads, Members, Plans, Payments, Attendance, Renewals, Reports, Training, Settings. Place Imports and Exports under Settings with shortcuts in Members and Reports. Owners see all sections. Reception sees operational sections and assigned follow-ups. Trainers land on Training. Keep gym context visible in the header and current page in the sidebar. Show trial status to owners with the expiry date and contract-defined choices at trial end.

## 3. CRM screen inventory

Routes are proposed and relative to the staff application. Requirements map to PRD.md.

| ID and route | Layout and data | Primary interactions and states |
|---|---|---|
| **C01 · Sign in and setup** `/sign-in`, `/setup` | Branded login, invite role and gym name. Owner setup sequence: gym profile, staff invitations, plan setup, data import and trial start summary. | Verify invite, sign in, resend or recover. Expired invite explains how to request a replacement. Save step progress. Show access-denied guidance for revoked roles. |
| **C02 · Dashboard** `/dashboard` | Page date filter and quick actions, then KPIs for upcoming expiries, dues, collections, visits. Below, renewal and lead work queues with next action and owner. | Cards open matching date-filtered data. Quick actions add a lead, register a member, and open check-in. Show data timestamp, no-activity state and retry for failed widgets. |
| **C03 · Leads** `/leads` | Search, stage/source/assignee filters, table with name, phone, stage, next action and last contact. Lead detail shows contact timeline. | Add, assign, advance stage, reschedule or convert. Conversion previews a possible member match. Show overdue, existing link and lost-lead states. |
| **C04 · Member directory** `/members` | Search by name/phone. Filter by status, plan, expiry and trainer. Rows show member, phone, plan, expiry, balance and status. | Add or open member. Preserve filters when returning from profile. Owner sees import controls. Duplicate warning offers review and allows separately confirmed shared numbers. |
| **C05 · Member profile** `/members/:id` | Header with name, status, expiry and balance. Tabs for Overview, Memberships, Payments, Attendance, and Trainer/App. Timeline shows relevant history. | Renew, record payment, check in, send app invite and assign trainer. Show upcoming term, missing trainer, invite status and archived member state. |
| **C06 · Plans** `/plans` | Plan table with name, duration, default fee and availability. Editor with name, days and fee. | Create, edit and archive. Show which changes apply to future sales and keep historical term details visible. |
| **C07 · Activate or renew** `/members/:id/terms/new` | Steps for plan and agreed fee, start date and calculated expiry, then review. Side summary shows current term and any upcoming term. | Preview dates and fee before submit. Show overlap beside date and stale-data conflict with a reload action. Success links to the new term and optional payment recording. |
| **C08 · Payments and dues** `/payments` | Filters for date, member, method and payment status. Rows show term, amount, paid date, method and recorder. Payment drawer shows balance, amount, date, method and optional internal reference. | Record partial payment. Show before/after balance. Block excess and invalid amounts. Owner-only reversal requires reason and a confirmation that explains report impact. Mark reversal against the original record. |
| **C09 · Attendance** `/attendance` | Persistent member search, result card with validity and recent visit. Below, today's visits with time and staff member. | Record visit from result. For expired membership, request a reason and permitted override. Show duplicate confirmation if retried and retain search context. |
| **C10 · Renewals** `/renewals` | Tabs for Upcoming and Expired. Local expiry windows, owner, contact status and next follow-up filters. Rows show expiry date, phone, balance and latest outcome. | Open WhatsApp draft, log result, reschedule, or renew. Show message preference and missing contact states. Keep queue and membership status consistent after renewal. |
| **C11 · Reports** `/reports` | Date range and tabs for Collections, Dues, Renewals and Attendance. Each report presents totals, trend if useful, underlying rows and an export action. | Change dates, drill down, export filtered results. Label the selected period and calculation basis. Zero results show an empty report. Loader and failure states preserve filters. |
| **C12 · Data imports and exports** `/settings/data` | Template download, upload, validation preview and confirmation. Preview shows approved, rejected and potential duplicate rows. History shows actor, counts and result. | Download row errors, correct spreadsheet, import approved data once. Show progress, partial validation and result counts. Exports show scope before generation. |
| **C13 · Training and assignments** `/training` | Tabs for Routine templates and Assigned members. Template editor lists exercises, sets, reps, rest and notes. Member panel shows assignments and accepted state. | Save draft, publish a version and assign. Show missing exercise mappings. Revised templates generate a new version. Trainer sees only assigned members. |
| **C14 · Settings and audit** `/settings` | Tabs for Gym profile, Staff and roles, Reminder settings, Trial and access, and Audit. Include branding preview and timezone. | Owner manages staff, brand, reminder offsets and trial conversion. Confirm revoke and show impact. Audit search filters actor, action and date. |

### Key desktop layouts

| Screen | Reading order and interaction detail |
|---|---|
| **Dashboard** | Header with gym, search and role → page name and date preset → four KPI cards in one row → renewal queue left and lead follow-ups right → newest visits below. At narrow widths stack cards in priority order. Preserve date selection in linked reports. |
| **Member profile** | Breadcrumb → member name and contact → status, expiry and dues → primary renew action → history tabs. On phone put renew and check-in under the header and move sensitive actions into the relevant tab. |
| **Renewal and payment** | Page or side drawer → selected member and current balance → fields → summary and save. Interest is in the proposed new term or balance. Distinguish a saved renewal from a recorded payment. Show confirmation only after the server acknowledges the write. |
| **Attendance** | Search field gets focus when opened from a quick action. Results show validity next to name. Confirmed check-in appears in the recent list and returns focus to search so reception can serve the next member. |

## 4. Member app screens

| ID | Screen | Layout, action and state |
|---|---|---|
| **A01** | Join gym | Gym logo, invite details, verify account and continue. Show expired/used invite and gym contact. Android route resolves or opens the web fallback. Offer iPhone installation guidance after account access. |
| **A02** | Today | Gym mark, date, next workout, Start workout, and limited reminder sections. Show rest day, no plan, pending sync and connected membership expiry. |
| **A03** | Plan and assignments | “From your trainer” inbox and “My routines” list. Assignment preview shows exercises and version. “Add to my routines” creates a personal copy. Show imported, revised and stale states. |
| **A04** | Active workout | Exercise and approved demo, previous entry, set fields, rest timer and session actions. Keep unfinished sets after backgrounding. Show completion confirmation and sync status. |
| **A05** | History and progress | Recent sessions, exercise search and personal records. Show empty state with a Start workout action. Mark pending records so members understand cross-device delay. |
| **A06** | Leaderboard | Intro and opt-in, name preview, current week and score table with rank, name and points. Show member's row even outside the visible top results. Explain one point per completed workout day and provide opt-out. |
| **A07** | Membership | Current status and dates, next term if present, renewal reminders and payment history. Show date, amount and term only, with reversal status if relevant. Hide the surface in paid App Only. |
| **A08** | Profile and reminders | Account, gym, sync status, workout and renewal preference controls, and notification permission state. Show resend or device recovery paths. Explain Home Screen install for iPhone push when unavailable. |

## 5. Connected interaction flows

```mermaid
flowchart TD
  Profile["Member profile"] --> Preview["Preview renewal term"]
  Preview --> Confirm["Confirm renewal"]
  Confirm --> Saved["Membership updated"]
  Saved --> Pay["Record payment if received"]
  Saved --> App["Updated member status"]
  Saved --> Queue["Old reminders closed"]
```

```mermaid
flowchart TD
  Template["Trainer templates"] --> Assign["Assign version"]
  Assign --> Inbox["Member assignments"]
  Inbox --> Import["Import editable copy"]
  Import --> Log["Log workout"]
  Log --> History["Personal history"]
  Log --> Score["Leaderboard after sync"]
```

## 6. Design behaviour and QA

- **Forms:** Use persistent labels, examples where needed, and inline error messages with a linked summary for multi-field errors. Preserve entered data on errors. Pending state prevents repeated clicks, and the UI resolves retries against the same request. Explain who can fix permission errors. [GOV.UK error summary guidance](https://design-system.service.gov.uk/components/error-summary/)
- **Tables and filters:** Use semantic headers and labelled sort buttons. Keep filters in the URL where they can be shared without exposing personal information. On mobile retain the decision fields, with a route to every detail. Use status chips consistently across directory, profile and queue.
- **Loading and errors:** Distinguish empty data, filtered zero results, offline, expired session, permission denied and server error. Use an inline retry with preserved filters or form input. Avoid showing stale balances as current. Confirm saved actions with visible status and accessible announcements.
- **Focus and accessibility:** Target WCAG 2.2 AA. Keep focus visible even under sticky controls, provide skip navigation, restore focus after dialogs, label icons and touch targets, and support reduced motion. Give exercise demos a text alternative. Verify contrast for each gym theme, keyboard flow, touch targets, 200% zoom and screen-reader labels. [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Assets and privacy:** Use approved logos and licensed exercise media. Use initials or member-chosen names on leaderboard. Protect staff-only financial fields at the API boundary. Use fictional member examples in demonstrations and design files.
- **Handoff checklist:** Walk C01–C14 and A01–A08 in desktop, Android and iPhone web where applicable. Prepare responsive wireframes and clickable prototypes from these specifications during implementation. Test empty and error states for renewals, payments, imports and sign-in. Validate labels with reception, confirm trainer assignment with one trainer, and observe iPhone installation with a member.
