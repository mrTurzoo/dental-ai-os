---
phase: 02-staff-roles-and-rbac
plan: "01"
subsystem: database
tags: [prisma, zod, rbac, staff-membership, seed-data]
requires:
  - phase: 01-foundation-and-clinic-settings
    provides: tenant-safe Prisma foundation, clinic context, owner membership, and synthetic demo clinic
provides:
  - Confirmed canonical Role enum and StaffMembership schema baseline for Phase 2
  - Server-safe Zod input contracts for staff membership create, role update, and status update flows
  - Synthetic demo staff memberships covering all approved MVP staff roles and inactive membership checks
affects: [02-staff-roles-and-rbac, 03-operational-dashboard, auth, rbac, seed-data]
tech-stack:
  added: []
  patterns: [server-only validation modules, strict Zod mutation schemas, clinic-scoped synthetic seed memberships]
key-files:
  created:
    - src/lib/validations/staff-membership.ts
  modified:
    - prisma/seed.ts
    - prisma/schema.prisma
key-decisions:
  - "Preserved the existing Role enum values and StaffMembership model as the canonical Phase 2 membership foundation."
  - "Kept lifecycle status out of staff creation input so status defaults remain controlled by server-side workflow code."
  - "Used direct synthetic staff creation in seed data only, without adding invite delivery, token, or acceptance flows."
patterns-established:
  - "Staff membership mutation inputs use strict Zod objects and only allow approved enum values."
  - "Seeded staff rows are scoped through clinicId and the existing clinicId_userId uniqueness constraint."
requirements-completed: [STAF-01, STAF-02]
duration: 4min
completed: 2026-04-25
---

# Phase 2 Plan 01: Staff Role Data Contracts Summary

**Canonical staff membership schema with strict Phase 2 mutation validation and synthetic demo role coverage**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-25T04:29:33Z
- **Completed:** 2026-04-25T04:33:00Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- Confirmed `Role`, `MembershipStatus`, `StaffMembership`, `clinicId`, and `@@unique([clinicId, userId])` remain the Phase 2 schema foundation.
- Added strict server-only validation schemas for staff creation, role changes, and status changes.
- Expanded synthetic seed data so the demo clinic has owner, dentist, receptionist, dental assistant, and billing admin memberships, including one inactive membership.

## Task Commits

Each task was committed atomically:

1. **Task 1: Confirm the Phase 2 schema stays within the approved membership model** - `485e297` (chore)
2. **Task 2: Add strict validation schemas for staff membership mutations** - `6862773` (feat)
3. **Task 3: Expand synthetic seed data for role and denial-path coverage** - `ca64250` (feat)

## Files Created/Modified

- `src/lib/validations/staff-membership.ts` - Server-only Zod schemas and inferred types for create, role update, and status update staff membership flows.
- `prisma/seed.ts` - Synthetic demo users and clinic-scoped memberships for all approved MVP roles, including an inactive membership.
- `prisma/schema.prisma` - Reviewed and formatted; the approved Phase 2 membership schema required no functional change.

## Decisions Made

- Preserved the existing `Role` enum and `StaffMembership` model instead of introducing a replacement membership identity model.
- Limited status updates to `ACTIVE` and `INACTIVE` for Phase 2 management flows while leaving `INVITED` and `SUSPENDED` as internal enum states.
- Kept seed data direct and local-demo oriented, with no invite delivery, token, acceptance, or cross-clinic switching scaffolding.

## Verification

- `rg -n "enum Role|enum MembershipStatus|model StaffMembership|@@unique\\(\\[clinicId, userId\\]\\)|@@index\\(\\[clinicId, status\\]\\)|@@index\\(\\[clinicId, role\\]\\)" prisma/schema.prisma`
- `rg -n "createStaffMembershipInputSchema|updateStaffMembershipRoleInputSchema|updateStaffMembershipStatusInputSchema|ACTIVE|INACTIVE" src/lib/validations/staff-membership.ts`
- `rg -n "CLINIC_OWNER|DENTIST|RECEPTIONIST|DENTAL_ASSISTANT|BILLING_ADMIN|INACTIVE" prisma/seed.ts`
- `npx prisma format`
- `npx prisma validate`
- `npm run lint`

## Deviations from Plan

None - plan executed exactly as written. Task 1 required no schema edit because the approved role and membership foundation already contained the required indexes and constraints.

## Issues Encountered

None.

## Known Stubs

None. Stub-pattern scanning found no empty placeholder values, TODO markers, or mock-only UI wiring in the created or modified plan files.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 02-02 and later Phase 2 work can rely on a stable membership enum/model baseline, strict staff mutation input contracts, and local synthetic memberships covering all approved MVP roles plus inactive-membership denial checks.

## Self-Check: PASSED

- Confirmed key files exist: `src/lib/validations/staff-membership.ts`, `prisma/seed.ts`, `prisma/schema.prisma`, and this summary.
- Confirmed task commits exist: `485e297`, `6862773`, and `ca64250`.

---
*Phase: 02-staff-roles-and-rbac*
*Completed: 2026-04-25*
