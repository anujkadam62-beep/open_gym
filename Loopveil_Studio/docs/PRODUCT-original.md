# Loopveil Gym Product Brief

**OpenGym-based Member App and Gym CRM**  
**3 December 2026 | Revision 2 | Internal product and launch brief**

## 1. Product overview

Loopveil will offer a gym-branded training app and a front-desk CRM that can be purchased separately or together. The member app is the main sales pitch. Trainers assign routines, members import and customise them, and workout logs feed an opt-in gym leaderboard. The CRM gives reception one place to renew memberships, record payments and attendance, and see who needs follow-up. The bundle brings membership status, payment history, and renewal reminders into the member app.

Start with independent, single-location gyms. There are two prospects to approach, with no confirmed buyer or member count yet. Offer the **full CRM + Member App trial** at either prospect. At the gym using DN Gym Management, start with sample data or an agreed subset and avoid switching its live operations during evaluation. At the newly opening gym, demonstrate the connected workflow from enquiry and membership signup through renewal and workout engagement.

## 2. Offers and pricing

| Offer | Setup | Monthly | First 12 months | What the gym buys |
|---|---:|---:|---:|---|
| **Member App Only** | ₹9,000 | ₹1,250 | ₹24,000 | Branded Android and web app, trainer routine assignment, personal routines, workout tracking, workout reminders, and leaderboard. Available as a paid option after the shared trial. |
| **CRM Only** | ₹10,000 | ₹1,500 | ₹28,000 | Staff web CRM for membership renewals, payment records, dues, attendance, and owner reports. Includes the staff renewal queue and assisted onboarding. |
| **App + CRM** | ₹15,000 | ₹2,000 | ₹39,000 | Both products with connected member identity, membership status, payment history, and member-facing renewal reminders. |

The bundle price is the established target. Standalone prices and the 14-day trial duration are proposals. Totals assume 12 paid months after setup and exclude applicable taxes and optional vendor charges. Use one location per offer initially. Set staff, member and migration limits after discovery and after measuring pilot onboarding and support costs.

**Setup covers** gym configuration, branding for app plans, rollout assistance, and role setup. CRM plans include one agreed spreadsheet import and staff training. **Subscription covers** ongoing access, hosting, product updates, and standard support. Quote additional data cleanup, custom integrations and messaging usage separately. Confirm payment milestones, support hours and cancellation terms before quoting.

The bundle is the primary offer for a new gym. It costs ₹500 more per month than CRM Only and ₹750 more than App Only. App Only lets a gym keep its existing CRM. The shared trial includes the complete single-location CRM and member app regardless of the paid pack a prospect is considering. A paid App Only gym can continue using its existing CRM. Any DN integration requires separate discovery.

## 3. Member app features

| Feature | Required behaviour | Delivery |
|---|---|---|
| Gym onboarding and branding | Member follows a gym invite or scans a join QR, verifies their account and sees the gym name, logo and colours. Gym staff can invite members and revoke gym access. | Trial |
| Routine creation | Members build and edit their own routines. Trainers can prepare reusable templates with exercises, sets, reps, rest and notes. | Trial |
| Trainer assignment and import | Trainer sends a template to an assigned member. The member previews it and imports an editable copy in one tap. Changes to a copy leave the trainer template and other members' copies intact. Show revised assignments as optional updates. Repeated taps must avoid duplicate imports. | Trial |
| Guided workouts and progress | Reuse openGym's routine editor, logging of sets, reps and weights, rest timer, session history and personal progress features. Validate behaviour on both launch surfaces. | Trial |
| Exercise demos | Keep stable exercise identifiers. Show cleared demonstration clips, stills or instructions based on availability. Use a reviewed starter set that covers the pilot trainer's routines. | Trial |
| Workout reminders | Let members opt in and choose the time. Use openGym's existing workout reminder mechanisms where suitable. Skip a reminder if the planned workout is already logged. Test permission denial and offline behaviour. | Trial |
| Weekly leaderboard | Participation is opt-in and gym-specific. Proposed scoring is one point per day with a completed workout, using the gym's local date. Display a chosen name and score. Merge duplicate synced completions and update the score after an eligible workout is deleted. | **Included in trial** |
| Membership status and history | Show the linked member's plan and validity dates. Payment history shows date, amount, and the membership it relates to. Keep UPI details, transaction references, and staff notes out of member responses. | Full trial and paid bundle |
| Renewal reminders | Show upcoming expiry inside the app and send push when approved and supported. Proposed defaults are seven days, three days and the expiry date, configurable after pilot feedback. Stop reminders for the old term when renewed. | Full trial and paid bundle |
| Announcements | Gym-wide announcements are a pending scope decision. Confirm whether the gym and members want them during the trial. | Pending |

## 4. CRM features

| Module | Required behaviour |
|---|---|
| Front-desk dashboard | Show memberships expiring soon, expired members, dues, collections and today's visits. Open the relevant filtered list from each count. |
| Member directory | Search by name or phone. View membership terms, payment history, attendance and trainer assignment. Archive records while preserving operational history. |
| Membership plans and renewals | Configure plan name, duration and default price. Store the agreed fee on the individual membership. Apply early renewals after the current term ends, preserve history, and prevent overlaps. Confirm freeze, transfer and grace-period rules individually. |
| Payments and dues | Staff records amounts actually received and payment method, including cash, card and UPI. Support partial payments, remaining dues, and owner-approved reversals with an audit record. Online checkout is a later capability. |
| Attendance | Staff selects a member and records a visit. Show membership validity, prevent duplicate submits and log approved overrides. Workout completions are separate from gym visits. Member QR check-in is a proposed later enhancement. |
| Renewal follow-up | List members by days to expiry and last contact. Give reception a prefilled WhatsApp draft they can review and send, and a place to log the result. Automated WhatsApp is a later integration. |
| Owner reports and export | Show date-filtered collections, dues, renewals and attendance. Collections reflect recorded payments and reversals. Give owners CSV exports and a spreadsheet import preview with row-level errors and duplicate checks. |
| Roles | Owners manage plans, staff, reporting and corrections. Reception handles memberships, payments and check-ins. Trainers manage templates and assigned members. App Only includes the trainer tools through a lightweight staff view. |
| Enquiries | Capture walk-ins and other enquiries, track stage and follow-up date, and convert leads to members without re-entering details. Included in the full trial. |

## 5. Platforms, integration and licensing

- **Android:** Adapt the openGym Capacitor build. Start with one Loopveil Android build that loads gym branding after member sign-in. Test a signed trial APK. Decide on Play Store distribution after the pilot.
- **Web and iPhone:** Host one responsive web app with gym-specific entry links and iPhone Home Screen installation guidance. For iPhone Web Push, members need the Home Screen app and notification permission. Keep renewal information available inside the app independently of notification permissions. [openGym hosting guide](https://github.com/DuarteSantos8/openGym/blob/main/docs/SELF_HOSTING.md)
- **Shared account:** Prove the same member account can receive assignments, log workouts offline, and sync between connected Android and web sessions. Adapt openGym's existing pairing flow to the gym invite experience. Test duplicate sync, revoked access and device replacement. [openGym mobile guide](https://github.com/DuarteSantos8/openGym/blob/main/docs/MOBILE.md)
- **Data ownership:** Use openGym as the training foundation. Use the CRM as the source for memberships, payments and attendance. Link the records with a stable member ID scoped to the gym. Keep payment details and trainer permissions enforced on the server. Test that users from separate gyms cannot view each other's records or scores.
- **Commercial media:** The upstream notice treats openGym code and Gym Visual media under separate terms. Before inviting a customer gym, secure written media rights covering the intended Android and web rollout, or ship a build with cleared replacements. The recommended fallback is trainer-filmed clips for the trial routines, with written permission, plus stills or text for remaining exercises. Review the AGPL obligations for the selected fork and CRM integration before release. Pin the upstream revision and retain required notices. [openGym licensing and media notice](https://github.com/DuarteSantos8/openGym/blob/main/NOTICE.md)

## 6. Build and launch sequence

| Stage | Deliverable | Exit check |
|---|---|---|
| **1. Technical setup** | Pin the openGym revision, select cleared exercise media, get a branded Android build and hosted web app running, and prove connected accounts. | Same account works on Android and iPhone web. One offline workout syncs after reconnecting. |
| **2. Member app** | Brand and invite flow, trainer assignments and editable imports, workout logging, workout reminders, and leaderboard. | A member receives and logs a routine on Android and iPhone web. |
| **3. Full CRM** | Staff roles, leads, members, plans, renewals, payments, dues, attendance, reporting, imports and exports, and settings. | Staff can run the daily front-desk workflows and the owner can reconcile reports. |
| **4. Connected trial** | Link app and CRM accounts, membership status, safe payment history, and renewal reminders. | The team completes the full trial acceptance walkthrough before customer access opens. |
| **5. Paid rollout** | Convert to the selected paid pack and carry forward eligible trial data. | The gym approves the data handover and the relevant staff and member access. |

Confirm delivery timing after the Android/web sync test, sample import review, and media decision. Automated WhatsApp, payment gateways, self-service QR attendance, multi-branch management and native iPhone distribution are future scope.

## 7. Trial and acceptance

Run a proposed **14-day full product trial** with an owner, reception user, trainer and about 10–20 members. The owner and reception can use all CRM modules. The trial includes branded onboarding, trainer routines, member training logs, the leaderboard, both reminder types, and connected membership and payment history. Offer sample data or an agreed import. At expiry, the gym chooses App Only, CRM Only or App + CRM.

Measure invitations accepted, first routine imports, first workouts logged, members who log again in week two, leaderboard participation, and trainer assignments without assistance. For CRM usage, measure staff usage, renewal follow-ups, report reconciliation and time spent onboarding. Agree success thresholds with the pilot gym before the start.

**Release checks.** Test trainer permissions, member data isolation, optional leaderboard visibility, repeated imports, offline workout sync, cross-device scores, time-zone boundaries, reminder permissions and early renewal. Before CRM go-live, reconcile the imported records and sample balances with the gym owner. Capture test findings in one list and get written sign-off on the agreed release scope. Changes to agreed workflows can be estimated separately.

## 8. Decisions to close before selling

1. Select and pin the openGym revision. Confirm media rights or approve the replacement clips.
2. Confirm the first trial gym, staff contact, devices, and data access. Ask the existing gym whether DN exports are available only if the gym wants to explore an integration.
3. Approve standalone pricing, trial terms, pack limits, setup deliverables, support and payment terms.
4. Confirm whether announcements are needed, initial leaderboard scoring, and each gym's preferred reminder schedule.

## 9. Implementation documents

- [PRD.md](PRD.md) defines trial requirements, architecture, data, implementation and release acceptance.
- [DESIGN.md](DESIGN.md) defines CRM and member screens, UI patterns, behaviour and accessibility.
- Brief structure reference [Asana project brief guide](https://asana.com/resources/project-brief).
