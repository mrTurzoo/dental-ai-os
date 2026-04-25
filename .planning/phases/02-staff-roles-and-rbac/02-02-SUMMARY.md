---
phase: 02-staff-roles-and-rbac
plan: "02"
subsystem: auth
tags: [rbac, capabilities, nextjs, server-only, prisma]

requires:
  - phase: 01-clinic-settings-foundation
    provides: ACTIVE membership-backed current clinic context
provides:
  - Static Phase 2 capability names
  - MVP role-to-capability map
  - Clinic-scoped capability guard helpers
affects: [staff-roles, dashboard, patient-crm, appointments, treatments, billing, ai-assistant, audit-logs]

tech-stack:
  added: []
  patterns:
    - Static capability map backed by StaffMembership role strings
    - Server-only authorization helpers layered on current clinic context

key-files:
  created:
    - src/lib/auth/capabilities.ts
    - src/lib/auth/require-capability.ts
  modified:
    - src/lib/auth/capabilities.ts

key-decisions:
  - "Use a static code-defined capability model for MVP RBAC instead of a database permissions table."
  - "Keep authorization failures generic and route-independent to avoid leaking clinic or role details."
  - "Layer capability checks on top of ACTIVE membership clinic resolution rather than replacing current clinic context."

patterns-established:
  - "Capability checks: pages, server actions, and DAL modules should call requireCapability, requireCapabilityForContext, or assertCapability instead of comparing roles inline."
  - "Restriction boundaries: patients.read is broader than billing.read and ai.review; staff.write is owner-only through the owner all-capability set."

requirements-completed: [STAF-03, STAF-04, STAF-05]

duration: 4min
completed: 2026-04-25
---

# Phase 02 Plan 02: Capability Authorization Infrastructure Summary

**Static clinic-scoped RBAC capabilities with reusable server-only authorization guards for pages, actions, and DAL modules**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-25T04:29:49Z
- **Completed:** 2026-04-25T04:33:06Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- Added the canonical Phase 2 capability list, including `ai.review`, `billing.write`, and staff/settings capabilities.
- Mapped MVP roles explicitly so billing and AI review access stay narrower than general patient viewing.
- Added `requireCapability`, `requireCapabilityForContext`, and `assertCapability` helpers on top of existing ACTIVE membership clinic resolution.

## Task Commits

Each task was committed atomically:

1. **Task 1: Define the canonical Phase 2 capability map** - `221c100` (feat)
2. **Task 2: Build reusable clinic-scoped authorization guards** - `9c02e72` (feat)
3. **Task 3: Verify the capability model encodes the approved restriction boundaries** - `5f547fe` (chore, empty verification commit)

Supporting fix:

- `d286983` (fix) - widened the internal capability array type before `includes` checks so TypeScript accepts the strict role map.

## Files Created/Modified

- `src/lib/auth/capabilities.ts` - Canonical capability names, read-only role map, and reusable role capability helpers.
- `src/lib/auth/require-capability.ts` - Server-only clinic-scoped authorization helpers using current clinic context.

## Decisions Made

- Used a static capability model for MVP RBAC rather than database-backed permissions or custom permission editing.
- Kept `src/lib/auth/capabilities.ts` free of database imports so it can remain a shared, server-safe authorization primitive.
- Used one generic authorization error message for missing, inactive, and unauthorized access paths.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed strict tuple inference in capability lookup**
- **Found during:** Overall verification after Task 3
- **Issue:** `npx tsc --noEmit` rejected `hasCapability` because TypeScript narrowed `includes` across the union of role capability tuples.
- **Fix:** Widened the selected role capability list to `readonly Capability[]` before calling `includes`.
- **Files modified:** `src/lib/auth/capabilities.ts`
- **Verification:** `npm run lint`, `npx tsc --noEmit`, and targeted capability grep checks passed.
- **Committed in:** `d286983`

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Required for TypeScript correctness only. No scope expansion.

## Issues Encountered

- None beyond the auto-fixed TypeScript inference issue documented above.

## Known Stubs

None - no stub patterns found in the plan-owned auth files.

## User Setup Required

None - no external service configuration required.

## Verification

- `npm run lint` passed.
- `npx tsc --noEmit` passed.
- Targeted grep checks confirmed `patients.read`, `billing.read`, `ai.review`, `staff.write`, and `requireCapability` are present.
- Boundary review confirmed `patients.read` is broader than `billing.read` and `ai.review`, while `staff.write` remains owner-only.

## Next Phase Readiness

Downstream staff pages, server actions, and DAL modules can now use one clinic-scoped capability guard model. Later modules should reuse these helpers rather than embedding route-specific role comparisons.

## Self-Check: PASSED

- Found created files: `src/lib/auth/capabilities.ts`, `src/lib/auth/require-capability.ts`, `.planning/phases/02-staff-roles-and-rbac/02-02-SUMMARY.md`.
- Found commits: `221c100`, `9c02e72`, `5f547fe`, `d286983`.

---
*Phase: 02-staff-roles-and-rbac*
*Completed: 2026-04-25*
