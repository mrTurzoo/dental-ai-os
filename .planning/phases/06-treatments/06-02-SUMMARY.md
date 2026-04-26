---
phase: 06-treatments
plan: "02"
subsystem: ui
tags: [nextjs, treatments, rbac, dal, dashboard]
requires:
  - phase: 06-treatments
    provides: treatment schema, lifecycle, validation, seed data, and server-only treatment DAL foundations from Plan 06-01
provides:
  - Compact server-rendered treatment list at /treatments
  - Stable server-rendered treatment detail read page at /treatments/[id]
  - Patient and appointment treatment read panels backed by treatment DAL output
  - Dashboard treatment readiness and /treatments quick action for treatment-capable roles
affects: [treatments, patients, appointments, dashboard, billing]
tech-stack:
  added: []
  patterns: [server-component treatment reads, DAL-backed linked treatment panels, capability-derived dashboard navigation]
key-files:
  created:
    - src/app/treatments/page.tsx
    - src/app/treatments/[id]/page.tsx
  modified:
    - src/lib/treatments/treatments.ts
    - src/app/patients/[id]/page.tsx
    - src/app/appointments/[id]/page.tsx
    - src/lib/dashboard/dashboard-overview.ts
key-decisions:
  - "Plan 06-02 exposes only read routes and dashboard navigation to /treatments; create and edit affordances remain deferred to Plan 06-03."
  - "Patient and appointment treatment context is rendered only from treatment DAL DTOs and is hidden when the DAL read fails."
  - "Treatment note language remains human-authored and operational, with no diagnostic, recommendation, or AI-generation framing."
patterns-established:
  - "Treatment read pages use async App Router params/searchParams and call server-only DAL functions directly from Server Components."
  - "Linked treatment panels catch unauthorized treatment reads and omit panels rather than leaking treatment availability to non-clinical roles."
requirements-completed: [TRT-01, TRT-02, TRT-04]
duration: 5min
completed: 2026-04-26
---

# Phase 06 Plan 02: Treatment Read Experiences Summary

**Server-rendered treatment list and detail reads with DAL-backed patient, appointment, and dashboard treatment integrations**

## Performance

- **Duration:** 5 min
- **Started:** 2026-04-26T22:16:00Z
- **Completed:** 2026-04-26T22:20:06Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- Added `/treatments` with status, search, assigned staff filters, desktop table, mobile cards, read-only notice copy, and no create-route affordance.
- Added `/treatments/[id]` with patient and optional appointment links, treatment summary fields, safe operational-note display, success notices, and no edit/status mutation controls.
- Replaced the patient treatment readiness placeholder with active and recent treatment panels when treatment reads are authorized.
- Added appointment linked treatment context and dashboard `/treatments` navigation for roles with `treatments.read`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build compact treatment list route** - `75e1f8e` (feat)
2. **Task 2: Build treatment detail read surface** - `edc4d41` (feat)
3. **Task 3: Wire patient, appointment, and dashboard treatment read integrations** - `fd54a27` (feat)

## Files Created/Modified

- `src/app/treatments/page.tsx` - Compact filterable treatment list using `listTreatments` DTOs and read-only treatment copy.
- `src/app/treatments/[id]/page.tsx` - Stable read-only treatment detail page with summary and draft operational note panels.
- `src/lib/treatments/treatments.ts` - Adds `staffFilters` to the treatment list DTO for assigned staff filtering.
- `src/app/patients/[id]/page.tsx` - Adds active and recent treatment panels through `getPatientTreatmentHistory`.
- `src/app/appointments/[id]/page.tsx` - Adds linked treatment panel through `getAppointmentLinkedTreatments`.
- `src/lib/dashboard/dashboard-overview.ts` - Marks treatment readiness available for treatment-capable roles and adds the shipped `/treatments` quick action.

## Decisions Made

- Kept Plan 06-02 strictly read-only: no `/treatments/new`, edit link, status form, or treatment mutation control was added.
- Used treatment DAL failure as the visibility boundary for linked panels, so receptionists and billing admins do not see treatment quick actions or linked treatment panels.
- Preserved Phase 6 terminal-state copy for completed and cancelled treatments without offering reopen or correction workflows.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added missing treatment staff filter DTOs**
- **Found during:** Task 1 (Build compact treatment list route)
- **Issue:** The Plan 06-02 list route contract required `data.staffFilters`, but the Plan 06-01 `listTreatments` implementation did not return it.
- **Fix:** Added active same-clinic dentist and dental assistant filter options to `listTreatments`, sorted by staff name.
- **Files modified:** `src/lib/treatments/treatments.ts`
- **Verification:** `npx prisma validate`, `npm run lint`, acceptance searches, and final TypeScript gate passed.
- **Committed in:** `75e1f8e`

---

**Total deviations:** 1 auto-fixed blocking issue
**Impact on plan:** Required to satisfy the documented list filter contract; no feature scope was broadened.

## Issues Encountered

- PowerShell in this environment does not support `&&`; verification commands were run with explicit `$LASTEXITCODE` checks instead.

## Verification

- `npx prisma validate` passed.
- `npm run lint` passed.
- `npx tsc --noEmit --pretty false` passed.
- All task acceptance `rg` checks passed, with no deferred treatment create/edit route affordances found.

## Known Stubs

None. Stub scan found only intentional fallback labels for optional linked appointments, assignments, codes, and empty note fields.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 06-03. Treatment create, edit, assignment, note update, and status mutation routes can build on the read surfaces and DAL-backed integration points added here.

## Self-Check: PASSED

- Created/modified files listed in this summary exist.
- Task commits `75e1f8e`, `edc4d41`, and `fd54a27` exist in git history.

---
*Phase: 06-treatments*
*Completed: 2026-04-26*
