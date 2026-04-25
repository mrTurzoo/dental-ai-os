---
phase: 01-foundation-and-clinic-settings
plan: "03"
subsystem: auth
tags: [prisma, postgres, nextjs, auth, tenancy]
requires:
  - phase: 01-01
    provides: Prisma 7 PostgreSQL schema and shared Prisma client foundation
provides:
  - Synthetic demo clinic seed data with owner membership and clinic settings
  - Server-only current clinic resolution backed by active staff membership
  - Owner-only authorization helper for Clinic Settings access
affects: [clinic-settings, staff-roles, dashboard, auth]
tech-stack:
  added: []
  patterns:
    - Idempotent Prisma upserts for demo workspace bootstrap
    - Server-only DAL helpers returning minimal clinic context DTOs
    - Owner authorization layered on current clinic membership resolution
key-files:
  created:
    - src/lib/auth/current-clinic.ts
    - src/lib/auth/require-owner.ts
    - .planning/phases/01-foundation-and-clinic-settings/01-03-SUMMARY.md
  modified:
    - prisma/seed.ts
key-decisions:
  - "Use process.env.DEMO_USER_EMAIL with a seeded demo owner fallback until real auth ships."
  - "Keep current clinic resolution minimal and tenant-scoped, then layer owner authorization on top."
patterns-established:
  - "Current clinic access must resolve through ACTIVE StaffMembership, not raw user identity."
  - "Clinic Settings authorization must use a shared server-only helper and fail with generic errors."
requirements-completed: [FND-03, FND-04, CLN-01]
duration: 35min
completed: 2026-04-25
---

# Phase 01 Plan 03: Demo tenant bootstrap with active membership resolution and owner-only Clinic Settings auth

**Synthetic clinic bootstrap, active membership-backed clinic context, and reusable owner-only Clinic Settings authorization for Phase 1**

## Performance

- **Duration:** 35 min
- **Started:** 2026-04-25T05:40:00+06:00
- **Completed:** 2026-04-25T06:15:43+06:00
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Added an idempotent Prisma seed for one synthetic clinic, one synthetic owner user, one active owner membership, and one clinic settings record.
- Implemented a server-only DAL helper that resolves the current clinic through the demo identity and an `ACTIVE` `StaffMembership`.
- Added an owner-only guard for Clinic Settings access with optional primary-owner enforcement and generic authorization failures.

## Task Commits

1. **Task 1: Seed the demo clinic, owner, membership, and settings records** - `a77bb53` (`feat`)
2. **Task 2: Implement current clinic resolution with membership enforcement** - `458ce7d` (`feat`)
3. **Task 3: Add the owner-only authorization guard** - `5b2d19f` (`feat`)

## Files Created/Modified

- `prisma/seed.ts` - Seeds the synthetic demo clinic workspace with idempotent upserts.
- `src/lib/auth/current-clinic.ts` - Resolves the demo user into a minimal clinic-scoped DTO through an active membership.
- `src/lib/auth/require-owner.ts` - Enforces clinic-owner access and optional primary-owner checks for Clinic Settings.
- `.planning/phases/01-foundation-and-clinic-settings/01-03-SUMMARY.md` - Records execution, verification, and issues for this plan.

## Decisions Made

- Used a narrow development bootstrap identity in the DAL instead of leaking demo auth behavior into UI code.
- Resolved timezone from `ClinicSettings` first, with `Clinic.timezone` as the safe fallback.
- Kept `requireOwner` separate from `getCurrentClinicContext` so later modules can compose clinic context without automatically requiring owner privileges.

## Deviations from Plan

None in the owned implementation files. Verification exposed pre-existing workspace limitations, but the planned code changes were implemented as specified.

## Issues Encountered

- `npx prisma db seed` could not run because Prisma 7 in this repo is not configured with `migrations.seed` in `prisma.config.ts`. This file was outside the plan ownership set, so it was not changed here.
- Direct DB-backed verification could not complete because the local PostgreSQL instance at `localhost:5432` refused connections.
- To verify the auth helpers despite the unavailable database, they were executed in isolated `react-server` processes with mocked Prisma methods. Success, missing-membership failure, and non-owner denial all behaved as expected.

## User Setup Required

None - no external service configuration required by this plan itself.

## Next Phase Readiness

- Clinic Settings pages and actions can now resolve a tenant-safe clinic context and require owner access through shared helpers.
- Full DB-backed seed verification will require a reachable local PostgreSQL instance and a Prisma 7 seed command entry in `prisma.config.ts`.

---
*Phase: 01-foundation-and-clinic-settings*
*Completed: 2026-04-25*
