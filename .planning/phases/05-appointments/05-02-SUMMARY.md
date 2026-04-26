---
phase: 05-appointments
plan: "02"
subsystem: appointments
tags: [nextjs, server-actions, appointments, rbac, audit, prisma]

requires:
  - phase: 05-appointments
    provides: Appointment schema, validation contracts, lifecycle helpers, scheduling helpers, and DAL read primitives from Plan 05-01
provides:
  - Appointment create, update, reschedule, cancel, and status mutation DAL functions
  - Thin appointment Server Actions with redacted audit events and route revalidation
  - Appointment create, edit, reschedule, and detail routes
  - Lifecycle-aware detail page controls for active and terminal appointment states
affects: [05-appointments, 06-treatments, 07-billing-operations, 09-audit-log-experience]

tech-stack:
  added: []
  patterns:
    - Server-only appointment mutations with DAL-level capability checks
    - useActionState form orchestration backed by thin Server Actions
    - Redacted appointment audit metadata using changed field and status tokens only

key-files:
  created:
    - src/app/appointments/actions.ts
    - src/app/appointments/_components/appointment-form-state.ts
    - src/app/appointments/_components/appointment-form.tsx
    - src/app/appointments/new/page.tsx
    - src/app/appointments/[id]/edit/page.tsx
    - src/app/appointments/[id]/reschedule/page.tsx
    - src/app/appointments/[id]/page.tsx
  modified:
    - src/lib/appointments/appointments.ts
    - src/lib/validations/appointment.ts

key-decisions:
  - "Appointment edit updates are detail-only; schedule and status are handled by separate reschedule and status actions."
  - "Appointment audit metadata remains redacted to changedFields, previousStatus, and newStatus tokens only."
  - "Appointment detail DTOs include clinic timezone so UI date and time ranges render in clinic-local time."

patterns-established:
  - "Appointment Server Actions pre-validate form state, then delegate all RBAC and tenant checks to the server-only DAL."
  - "Terminal appointment lifecycle rules are enforced in the DAL and reflected in the detail page action surface."
  - "Cancel and no-show actions use explicit in-page confirmation surfaces instead of browser confirm."

requirements-completed: [APT-01, APT-02, APT-04]

duration: 11min
completed: 2026-04-26
---

# Phase 05 Plan 02: Appointment Workflow Summary

**Appointment lifecycle mutations, redacted audit Server Actions, and clinic-local create/edit/reschedule/detail UI routes**

## Performance

- **Duration:** 11 min
- **Started:** 2026-04-26T12:48:57Z
- **Completed:** 2026-04-26T13:00:02Z
- **Tasks:** 3
- **Files modified:** 9

## Accomplishments

- Added appointment create, update, reschedule, cancel, and status mutation functions with `appointments.write`, same-clinic checks, active patient enforcement, business-hours validation, overlap checks, and lifecycle guards.
- Added thin Server Actions that pre-validate form payloads, call DAL mutations, write redacted appointment audit events, revalidate affected routes, and redirect with safe status tokens.
- Added create, edit, reschedule, and detail appointment routes using the existing light healthcare SaaS UI patterns.
- Added lifecycle-aware detail controls for confirm, check-in, reschedule, cancel, no-show, and complete flows, with terminal appointments rendered read-only.

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement appointment mutation functions in the DAL** - `73bcdeb` (feat)
2. **Task 2: Add thin appointment Server Actions with redacted audit events** - `7bdbd9c` (feat)
3. **Task 3: Build appointment create/edit form routes and detail action surface** - `f417c52` (feat)

## Files Created/Modified

- `src/lib/appointments/appointments.ts` - Added lifecycle mutation functions and clinic timezone in detail DTOs.
- `src/lib/validations/appointment.ts` - Aligned edit validation with detail-only update fields.
- `src/app/appointments/actions.ts` - Added Server Actions, audit orchestration, revalidation, and redirects.
- `src/app/appointments/_components/appointment-form-state.ts` - Added form state and field error types.
- `src/app/appointments/_components/appointment-form.tsx` - Added create/edit/reschedule form component using `useActionState`.
- `src/app/appointments/new/page.tsx` - Added appointment creation route.
- `src/app/appointments/[id]/edit/page.tsx` - Added detail edit route.
- `src/app/appointments/[id]/reschedule/page.tsx` - Added schedule-only reschedule route.
- `src/app/appointments/[id]/page.tsx` - Added appointment detail page and lifecycle controls.

## Decisions Made

- Kept appointment editing scoped to patient, assigned staff, reason, chair or room, and operational note fields; schedule changes use `/appointments/[id]/reschedule`, and status changes use dedicated detail actions.
- Preserved rescheduling as a schedule mutation only. No rescheduled lifecycle status was added.
- Kept audit metadata limited to changed field names and previous/new status tokens; no patient names, reasons, notes, rooms, raw input, or appointment snapshots are stored.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Aligned update validation with edit workflow**
- **Found during:** Task 1 (Implement appointment mutation functions in the DAL)
- **Issue:** `updateAppointmentInputSchema` still required schedule and status fields from the foundation plan, but Plan 05-02 requires edit forms to submit detail fields only.
- **Fix:** Removed schedule and status fields from the update schema so edit forms and DAL mutations share the same contract.
- **Files modified:** `src/lib/validations/appointment.ts`
- **Verification:** `npm run lint` and Task 1 static acceptance checks passed.
- **Committed in:** `73bcdeb`

**2. [Rule 2 - Missing Critical] Added clinic timezone to appointment detail DTO**
- **Found during:** Task 3 (Build appointment create/edit form routes and detail action surface)
- **Issue:** The detail page had to render clinic-local date and time ranges, but the existing detail DTO did not expose the clinic timezone.
- **Fix:** Added `timezone` to `AppointmentDetail` and populated it from the authorized clinic access context.
- **Files modified:** `src/lib/appointments/appointments.ts`
- **Verification:** `npm run lint`, Task 3 static acceptance checks, and plan-level verification passed.
- **Committed in:** `f417c52`

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 missing critical)
**Impact on plan:** Both changes were required to satisfy the documented workflow contracts. No deferred appointment features were introduced.

## Issues Encountered

- The plan's Task 3 verification command used `&&`, which this PowerShell environment rejected as a statement separator. Reran the same check with PowerShell-safe command sequencing, and it passed.

## Verification

- `npm run lint` - passed for each task and plan-level verification.
- `npx prisma validate` - passed.
- Task-specific static acceptance checks - passed.
- Negative scope gate for week/month grid, reminders, SMS/email automation, AI summary, waitlist, and online booking - passed.

## Known Stubs

None. Stub-pattern scan hits were legitimate class names, type literals, empty initial form state, and safe empty string normalization; no placeholder UI or unwired mock data was added.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 05-03 can build the schedule list and patient-linked appointment panels on top of the mutation functions, Server Actions, and detail routes added here.

## Self-Check: PASSED

- Confirmed summary and all nine implementation files exist.
- Confirmed task commits `73bcdeb`, `7bdbd9c`, and `f417c52` exist in git history.

---
*Phase: 05-appointments*
*Completed: 2026-04-26*
