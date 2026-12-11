# Changelog

## Authentication 1.0

- Added verified public owner registration, gym onboarding, trial deduplication and a workspace approval command.
- Added Google OpenID Connect authorization with state, nonce, PKCE, signed token verification, and explicit linking for existing staff.
- Added independent email proof for staff invitations and support for accepting an invite with Google.
- Added profile and photo settings, password recovery and change forms, Google disconnect safeguards, and active session controls.
- Updated the split-screen authentication experience and documented provider configuration, startup, tests and migrations.

## Functional 1.0.0

- Added directory search by email, plan and expiry filters, archive restoration, upcoming membership details and member attendance calendars.
- Added renewal ranges through 30 days, follow-up history and due follow-up filters. Contiguous early renewals close old follow-ups while a gap keeps the original renewal visible.
- Added protected downloadable receipts and daily total exports. Report requests now load payments and visits for their selected period while retaining complete balance calculations.
- Added staff invitation replacement, all-session sign out, configurable gym time zone and reminder offsets, audit downloads and export audit events.
- Added CSV templates, membership and payment previews, stable external ID checks, and downloadable import rejections.
- Scoped openGym keys to individual workspaces, made identical claims retry-safe, removed payment methods from member snapshots and surfaced synchronization recovery.
- Preserved the existing staff interface and added migration, restart, backup restoration, concurrent payment and browser coverage.
