---
phase: 05-appointments
plan: "03"
subsystem: appointments
tags: [nextjs, prisma, rbac, appointments, dashboard]
requires:
  - phase: 05-appointments
    provides: Appointment schema, lifecycle mutations, detail routes, and scheduling helpers from plans 05-01 and 05-02
provides:
  - Clinic-scoped appointment schedule queries gated by appointments.read
  - Today-first /appointments agenda with compact next-7-days panel
  - Patient detail upcoming and recent appointment panels
  - Dashboard appointment readiness and quick actions for appointment-capable roles
affects: [appointments, patient-crm, dashboard, rbac]
tech-stack:
  added: []
  patterns:
    - Server-only DAL DTOs for appointment schedule and patient history views
    - Next.js Server Component schedule page using async searchParams
key-files:
  created:
    - src/app/appointments/page.tsx
  modified:
    - src/lib/appointments/appointments.ts
    - src/app/patients/[id]/page.tsx
    - src/lib/dashboard/dashboard-overview.ts
key-decisions:
  - "Use existing clinic timezone helpers for daily and near-term appointment DTOs instead of adding a date library."
  - "Hide patient appointment panels when appointments.read is unavailable, preserving billing-admin appointment isolation."
  - "Dashboard appointment navigation is derived from appointments.read and appointments.write capabilities."
patterns-established:
  - "Schedule reads query only access.clinicId and return UI-ready groups without presentation-layer Prisma access."
  - "Patient-linked appointment context is optional on patient detail and only renders after DAL authorization succeeds."
requirements-completed: [APT-03, APT-04]
duration: 6min
completed: 2026-04-26T13:09:12Z
---

# Phase 05 Plan 03: Clinic Schedule Views Summary

**Clinic-scoped appointment schedule reads with a today-first agenda, next-7-days panel, patient appointment history, and capability-aware dashboard links**

## Performance

- **Duration:** 6 min
- **Started:** 2026-04-26T13:03:06Z
- **Completed:** 2026-04-26T13:09:12Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Added `listAppointmentSchedule` and `getPatientAppointmentHistory` as `appointments.read`-gated DAL functions scoped by `clinicId`.
- Created `/appointments` with a today-first agenda, simple filters, role-aware create action, and compact near-term schedule panel.
- Replaced patient-detail appointment placeholder content with upcoming and recent appointment history for appointment readers only.
- Updated dashboard readiness and quick actions so appointment readers see `/appointments` and appointment writers see `/appointments/new`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add clinic-scoped schedule and patient history queries** - `08428d0` (feat)
2. **Task 2: Build the today-first appointment schedule page** - `e4eef65` (feat)
3. **Task 3: Wire patient appointment panels and dashboard appointment availability** - `f582bb6` (feat)

**Plan metadata:** Pending final docs commit.

## Files Created/Modified

- `src/lib/appointments/appointments.ts` - Added schedule and patient appointment history DTOs with clinic-scoped Prisma filters and appointment capability checks.
- `src/app/appointments/page.tsx` - Added the schedule page with filters, agenda rows, mobile cards, empty state, and next-7-days panel.
- `src/app/patients/[id]/page.tsx` - Added appointment history panels that render only when `getPatientAppointmentHistory` succeeds.
- `src/lib/dashboard/dashboard-overview.ts` - Added appointment quick action hrefs and available readiness copy for appointment-capable roles.

## Decisions Made

- Used the existing `parseClinicWallTimeToUtc`, `getClinicDateRange`, `getTodayClinicDate`, and `addClinicDays` helpers for schedule windows.
- Kept patient appointment history rendering fail-closed for roles without `appointments.read`; the patient page remains usable for patient readers without appointment visibility.
- Kept dashboard appointment links capability-derived so billing admins continue without appointment schedule visibility.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- PowerShell in this environment does not support `&&`; verification commands were run with equivalent `$LASTEXITCODE` checks.

## Known Stubs

None. Stub scan found no placeholders or unwired mock data in the created/modified plan files.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Plan 05-04 can verify appointment lifecycle, permissions, schedule views, and settings integration against the now-linked schedule, patient detail, and dashboard surfaces.

## Self-Check: PASSED

- Found all created/modified plan files.
- Found task commits `08428d0`, `e4eef65`, and `f582bb6` in git history.

---
*Phase: 05-appointments*
*Completed: 2026-04-26*
