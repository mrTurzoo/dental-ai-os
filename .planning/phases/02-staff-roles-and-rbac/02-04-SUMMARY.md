---
phase: 02-staff-roles-and-rbac
plan: "04"
subsystem: auth
tags: [rbac, staff-roles, nextjs, server-actions, prisma]

requires:
  - phase: 02-staff-roles-and-rbac
    provides: Staff membership DAL, owner-only staff roles route, and capability model from plans 02-02 and 02-03
provides:
  - Narrow Clinic Settings entry point to owner-only Staff Roles
  - Server action owner re-authorization for staff membership mutations
  - Final static verification of clinic-scoped, non-destructive staff lifecycle behavior
affects: [dashboard, patient-crm, billing, ai-assistant, audit-logs]

tech-stack:
  added: []
  patterns:
    - Server actions re-authorize owner access before delegating to server-only DAL mutations
    - Staff membership mutations stay scoped by active clinic membership and clinicId filters

key-files:
  created:
    - .planning/phases/02-staff-roles-and-rbac/02-04-SUMMARY.md
  modified:
    - src/app/settings/page.tsx
    - src/app/settings/staff/actions.ts

key-decisions:
  - "Keep Staff Roles navigation as a narrow Clinic Settings affordance instead of adding global navigation."
  - "Require owner access directly inside every staff mutation server action while preserving DAL capability checks."

patterns-established:
  - "Owner-only server action hardening: page access checks do not replace action-level authorization."
  - "Non-destructive staff lifecycle: create, role update, deactivate, and reactivate without delete paths."

requirements-completed: [STAF-03, STAF-04, STAF-05]

duration: 3min
completed: 2026-04-25
---

# Phase 02 Plan 04: Final RBAC Hardening Summary

**Owner-only Staff Roles access hardened across settings navigation, page loads, server actions, and clinic-scoped staff membership mutations**

## Performance

- **Duration:** 3 min
- **Started:** 2026-04-25T04:46:24Z
- **Completed:** 2026-04-25T04:49:00Z
- **Tasks:** 3
- **Files modified:** 2

## Accomplishments

- Added a narrow Clinic Settings entry point to `/settings/staff` that frames Staff Roles as owner-only settings work.
- Added explicit `requireOwner()` checks inside every staff membership mutation server action.
- Verified the shared capability model keeps `billing.read` and `ai.review` narrower than `patients.read`.
- Verified staff DAL mutations filter by `clinicId` and expose no destructive delete path.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add the narrow settings-area entry point for Staff Roles** - `c106472` (feat)
2. **Task 2: Verify denial paths across page load and server actions** - `7e0a1f2` (fix)
3. **Task 3: Verify shared auth reuse and no destructive or cross-clinic escape hatches** - `dd73cd5` (chore, empty verification commit)

## Files Created/Modified

- `src/app/settings/page.tsx` - Adds a scoped Staff Roles link inside the existing Clinic Settings page.
- `src/app/settings/staff/actions.ts` - Re-authorizes owner access inside create, role update, and status update server actions.
- `.planning/phases/02-staff-roles-and-rbac/02-04-SUMMARY.md` - Records Phase 02 Plan 04 execution results.

## Decisions Made

- Kept Staff Roles discoverability inside Clinic Settings instead of introducing a dashboard, sidebar, clinic switcher, or app shell.
- Duplicated the owner authorization check in server actions intentionally, because Next.js Server Actions are independent mutation entry points and must not rely only on page rendering gates.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] Added action-layer owner re-authorization**
- **Found during:** Task 2 (Verify denial paths across page load and server actions)
- **Issue:** Staff mutations delegated to the server-only DAL capability checks, but the action file did not yet contain the plan-required explicit `requireOwner()` action-path re-authorization.
- **Fix:** Imported `requireOwner()` and called it at the start of each staff mutation action.
- **Files modified:** `src/app/settings/staff/actions.ts`
- **Verification:** `rg -n "requireOwner|requireCapability|use server|redirect|Staff Roles" src/lib/auth/require-capability.ts src/app/settings/staff/actions.ts src/app/settings/staff/page.tsx`; `npm run lint`
- **Committed in:** `7e0a1f2`

---

**Total deviations:** 1 auto-fixed (1 missing critical)
**Impact on plan:** The fix tightens authorization without expanding product scope or changing the staff management model.

## Issues Encountered

None.

## Verification

- `npm run lint` - passed
- `npx tsc --noEmit` - passed
- `npx prisma validate` - passed
- Owner-only staff route verified by `src/app/settings/staff/page.tsx` calling `requireOwner()` before data fetch.
- Mutation re-authorization verified by `src/app/settings/staff/actions.ts` calling `requireOwner()` inside every mutation action before DAL delegation.
- Missing and inactive memberships fail closed through `getCurrentClinicContext()` via `requireOwner()` and `requireCapability()`.
- No destructive staff delete path found in `src/lib/staff/staff-memberships.ts` or `src/app/settings/staff/actions.ts`.
- Capability inspection confirmed `billing.read` is limited to clinic owners and billing admins, and `ai.review` is limited to clinic owners and dentists, while `patients.read` remains broader.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 2 RBAC is ready for the role-aware dashboard phase. Downstream dashboard, patient, billing, and AI work should reuse the established capability checks and server action re-authorization pattern.

## Self-Check: PASSED

- Found summary file: `.planning/phases/02-staff-roles-and-rbac/02-04-SUMMARY.md`
- Found task commit: `c106472`
- Found task commit: `7e0a1f2`
- Found task commit: `dd73cd5`

---
*Phase: 02-staff-roles-and-rbac*
*Completed: 2026-04-25*
