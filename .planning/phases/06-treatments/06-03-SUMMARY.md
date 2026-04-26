---
phase: 06-treatments
plan: "03"
subsystem: treatments
tags: [nextjs, treatments, server-actions, rbac, audit, prisma]
requires:
  - phase: 06-treatments
    provides: treatment schema, lifecycle helpers, validation schemas, read DTOs, and read-only treatment surfaces from Plans 06-01 and 06-02
provides:
  - Treatment create, update, and status mutation DAL functions
  - Audited treatment Server Actions with redacted metadata
  - Treatment create and edit routes with bounded human-authored operational notes
  - Write-gated create, edit, status, patient, appointment, and dashboard affordances
affects: [treatments, patients, appointments, dashboard, billing, audit]
tech-stack:
  added: []
  patterns: [server-only mutation DAL, thin audited Server Actions, useActionState treatment form, terminal treatment workflow controls]
key-files:
  created:
    - src/app/treatments/actions.ts
    - src/app/treatments/_components/treatment-form-state.ts
    - src/app/treatments/_components/treatment-form.tsx
    - src/app/treatments/new/page.tsx
    - src/app/treatments/[id]/edit/page.tsx
  modified:
    - src/lib/treatments/treatments.ts
    - src/app/treatments/page.tsx
    - src/app/treatments/[id]/page.tsx
    - src/app/patients/[id]/page.tsx
    - src/app/appointments/[id]/page.tsx
    - src/lib/dashboard/dashboard-overview.ts
key-decisions:
  - "Treatment mutations stay in the server-only DAL and all write paths call treatments.write through requireCapability."
  - "Treatment audit metadata is limited to changedFields and status tokens; title, code, summary, draftNotes, patient names, appointment reasons, and snapshots are excluded."
  - "Completed and cancelled treatments remain terminal in Phase 6 with no edit, reopen, delete, correction, billing creation, or AI note controls."
patterns-established:
  - "Treatment Server Actions pre-validate form payloads, delegate ownership and workflow checks to the DAL, write redacted audit events, revalidate affected routes, and redirect with status notices."
  - "Treatment form UI displays patient context on edit without allowing patient reassignment."
requirements-completed: [TRT-01, TRT-02, TRT-03, TRT-04]
duration: 7min
completed: 2026-04-27
---

# Phase 06 Plan 03: Treatment Mutation Workflows Summary

**RBAC-checked treatment create, edit, assignment, note, and locked status mutation workflows with redacted audit events**

## Performance

- **Duration:** 7 min
- **Started:** 2026-04-26T22:28:40Z
- **Completed:** 2026-04-26T22:35:48Z
- **Tasks:** 3
- **Files modified:** 11

## Accomplishments

- Added treatment DAL mutations for create, update, and status changes with same-clinic patient, appointment, dentist, and assistant validation.
- Added thin Server Actions that pre-validate inputs, write treatment audit events with redacted metadata only, revalidate affected routes, and redirect to existing success notices.
- Added the treatment form, `/treatments/new`, and `/treatments/[id]/edit` with bounded fields and human-authored operational note copy.
- Wired create/edit/status controls into treatment list/detail plus patient, appointment, and dashboard create-treatment affordances.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add mutation DAL functions and thin audited Server Actions** - `15d2c49` (feat)
2. **Task 2: Build treatment form component and create/edit routes** - `51b8485` (feat)
3. **Task 3: Wire status action controls and create affordances** - `3f8e1f1` (feat)

## Files Created/Modified

- `src/lib/treatments/treatments.ts` - Adds create, update, and status mutation functions with workflow, RBAC, and tenant validation.
- `src/app/treatments/actions.ts` - Adds treatment Server Actions with form parsing, redacted audit logging, path revalidation, and redirects.
- `src/app/treatments/_components/treatment-form-state.ts` - Adds treatment form action state and field error contract.
- `src/app/treatments/_components/treatment-form.tsx` - Adds the client form for create/edit workflows.
- `src/app/treatments/new/page.tsx` - Adds the treatment creation route.
- `src/app/treatments/[id]/edit/page.tsx` - Adds the treatment edit route with terminal-state handling.
- `src/app/treatments/page.tsx` - Adds write-gated create affordances.
- `src/app/treatments/[id]/page.tsx` - Adds edit link and valid next status action forms.
- `src/app/patients/[id]/page.tsx` - Adds active-patient create-treatment affordance when treatment writes are allowed.
- `src/app/appointments/[id]/page.tsx` - Adds appointment-linked create-treatment affordance when treatment writes are allowed.
- `src/lib/dashboard/dashboard-overview.ts` - Adds `/treatments/new` as a treatment write quick action.

## Decisions Made

- Kept treatment status mutation controls limited to the locked Phase 6 transition matrix.
- Kept edit pages read-only for terminal treatments by relying on the DAL terminal edit guard.
- Kept patient reassignment out of edit workflows; the edit form shows patient context but update payloads only include editable fields.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed treatment mutation actor and edit payload typing**
- **Found during:** Task 2 (Build treatment form component and create/edit routes)
- **Issue:** The Task 1 mutation result used `access.actorMembershipId`, but the current clinic context exposes `membershipId`. The update action also initially passed `patientId` into the strict update schema even though patient reassignment is not an editable treatment field.
- **Fix:** Mapped `membershipId` into the audit-facing `actorMembershipId` result field and added an update payload builder that excludes `patientId`.
- **Files modified:** `src/lib/treatments/treatments.ts`, `src/app/treatments/actions.ts`
- **Verification:** `npx tsc --noEmit --pretty false`, `npx prisma validate`, and `npm run lint` passed.
- **Committed in:** `51b8485`

---

**Total deviations:** 1 auto-fixed bug
**Impact on plan:** Required for strict typing and for the planned edit workflow to submit only editable treatment fields. No scope was broadened.

## Issues Encountered

- PowerShell command parsing split one complex `rg` pattern containing quoted alternation; the check was rerun as simpler equivalent searches.

## Verification

- `npx prisma validate` passed.
- `npm run lint` passed.
- `npx tsc --noEmit --pretty false` passed.
- Task acceptance `rg` checks passed, including audit redaction and prohibited workflow checks.

## Known Stubs

None. Stub scan hits were intentional empty-string form fallbacks, initialized empty arrays/objects, optional null checks, route labels, and existing module readiness copy that does not block this plan goal.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 06-04 verification. Treatment create, edit, assignment, note, status, terminal handling, and audit redaction behavior can now be smoke-tested against demo users and synthetic treatment records.

## Self-Check: PASSED

- Created/modified files listed in this summary exist.
- Task commits `15d2c49`, `51b8485`, and `3f8e1f1` exist in git history.

---
*Phase: 06-treatments*
*Completed: 2026-04-27*
