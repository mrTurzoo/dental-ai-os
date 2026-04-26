---
phase: 05-appointments
plan: "01"
subsystem: database
tags: [prisma, appointments, rbac, multi-tenant, zod]

requires:
  - phase: 04-patient-crm
    provides: Clinic-scoped active and archived patient records
provides:
  - Clinic-owned Appointment Prisma model with lifecycle status enum
  - Synthetic demo appointment seed records for active demo patients
  - Strict appointment validation schemas for scheduling workflows
  - Appointment lifecycle and scheduling helper contracts
  - Server-only appointment DAL foundation with same-clinic validation helpers
affects: [05-appointments, 06-treatments, 07-billing-operations, 09-audit-log-experience]

tech-stack:
  added: []
  patterns:
    - Server-only appointment DAL with capability checks and safe DTOs
    - Clinic-scoped relation validation using current membership access
    - Settings-backed appointment scheduling helpers without a date dependency

key-files:
  created:
    - src/lib/validations/appointment.ts
    - src/lib/appointments/lifecycle.ts
    - src/lib/appointments/scheduling.ts
    - src/lib/appointments/appointments.ts
  modified:
    - prisma/schema.prisma
    - prisma/seed.ts

key-decisions:
  - "Appointment rescheduling remains a schedule mutation, not a separate status."
  - "Appointment DAL helpers validate patients, staff, settings, and appointments through access.clinicId."
  - "Overlap validation is app-level foundation logic for assigned staff and chair or room; database exclusion constraints remain future hardening."

patterns-established:
  - "Appointment reads return safe DTOs instead of raw Prisma records."
  - "Appointment form options come from active same-clinic patients and staff only."
  - "Terminal statuses are centrally enforced through lifecycle helpers before editable form data is returned."

requirements-completed: [APT-01, APT-04]

duration: 8min
completed: 2026-04-26
---

# Phase 05 Plan 01: Appointment Data Foundation Summary

**Clinic-owned appointment schema, strict workflow inputs, lifecycle/scheduling helpers, and server-only same-clinic DAL primitives**

## Performance

- **Duration:** 8 min
- **Started:** 2026-04-26T12:38:02Z
- **Completed:** 2026-04-26T12:45:55Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- Added `AppointmentStatus` and `Appointment` to Prisma with clinic, patient, assigned staff, creator, scheduling, status, cancellation, and index coverage.
- Seeded deterministic synthetic appointments for active demo patients only.
- Added strict Zod schemas for appointment query, create, update, reschedule, cancel, and status workflows.
- Added lifecycle helpers for active, terminal, and valid status transitions without introducing a rescheduled status.
- Added scheduling helpers for clinic wall-time conversion, clinic date ranges, defaults, business-hours validation, and room normalization.
- Added a server-only appointment DAL foundation with safe DTOs, form options, detail/form reads, and same-clinic validation helpers.

## Task Commits

1. **Task 1: Add appointment schema and synthetic seed records** - `fa0ae0f` (feat)
2. **Task 2: Add appointment validation and lifecycle helper contracts** - `ce5f250` (feat)
3. **Task 3: Create the server-only appointment DAL foundation** - `9e52e81` (feat)

## Files Created/Modified

- `prisma/schema.prisma` - Added appointment status enum, appointment model, relations, and tenant/time/status indexes.
- `prisma/seed.ts` - Added synthetic demo appointments scoped to the demo clinic and active demo patients.
- `src/lib/validations/appointment.ts` - Added strict appointment workflow input schemas and inferred types.
- `src/lib/appointments/lifecycle.ts` - Added terminal/active status sets and transition guards.
- `src/lib/appointments/scheduling.ts` - Added clinic time, date range, defaults, business-hours validation, and room normalization helpers.
- `src/lib/appointments/appointments.ts` - Added server-only appointment DTOs, read helpers, and same-clinic validation primitives.

## Decisions Made

- Followed Phase 5 lifecycle semantics exactly: no `RESCHEDULED` status, terminal states cannot be edited, and active overlap states are `SCHEDULED`, `CONFIRMED`, and `CHECKED_IN`.
- Kept scheduling timezone logic isolated in `src/lib/appointments/scheduling.ts` and did not add a date/time dependency.
- Returned safe appointment DTOs from the DAL and avoided raw Prisma record exposure to UI layers.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- PowerShell initially parsed the Task 3 `rg` verification pattern incorrectly; reran the same static check with PowerShell-safe quoting and it passed.
- `npx tsc --noEmit --pretty false` remains blocked by stale generated Next.js files:
  - `.next/dev/types/routes.d.ts(61,5): error TS1161: Unterminated regular expression literal.`
  - `.next/dev/types/routes.d.ts(68,1): error TS1128: Declaration or statement expected.`
  - `.next/dev/types/validator.ts(83,1): error TS1128: Declaration or statement expected.`

## Verification

- `npx prisma format` - passed during Task 1.
- `npx prisma validate` - passed during Task 1, Task 3, and plan-level verification.
- `npm run lint` - passed during Task 2, Task 3, and plan-level verification.
- Static `rg` acceptance checks - passed for all tasks.
- `npx tsc --noEmit --pretty false` - blocked by the known stale `.next/dev/types` issue above.

## Known Stubs

None. Stub-pattern scan hits were legitimate string literals or Prisma config tokens, not placeholder data or unwired UI stubs.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 05-02 can build appointment create/update/reschedule/cancel/status workflows on top of the schema, validation contracts, lifecycle helpers, scheduling helpers, and DAL validation primitives added here.

## Self-Check: PASSED

- Confirmed summary and all six implementation files exist.
- Confirmed task commits `fa0ae0f`, `ce5f250`, and `9e52e81` exist in git history.

---
*Phase: 05-appointments*
*Completed: 2026-04-26*
