---
phase: 07-billing-operations
plan: "03"
subsystem: billing-ui
tags: [nextjs, prisma, rbac, billing, dashboard]

requires:
  - phase: 07-billing-operations
    provides: Billing schema, DAL mutations, and create/edit/payment flows from plans 07-01 and 07-02
provides:
  - Restricted billing list and billing detail routes
  - Billing read context panels for patient, treatment, and appointment details
  - Billing-aware dashboard quick actions and billing-role summary counts
affects: [billing-operations, patient-crm, appointments, treatments, dashboard]

tech-stack:
  added: []
  patterns:
    - Server Components call server-only billing DAL helpers
    - Billing UI fails closed by catching authorization errors and omitting financial sections

key-files:
  created:
    - src/app/billing/page.tsx
    - src/app/billing/[id]/page.tsx
  modified:
    - src/lib/billing/billing.ts
    - src/lib/validations/billing.ts
    - src/app/patients/[id]/page.tsx
    - src/app/treatments/[id]/page.tsx
    - src/app/appointments/[id]/page.tsx
    - src/lib/dashboard/dashboard-overview.ts

key-decisions:
  - "Billing list/detail and linked context surfaces fail closed by relying on billing.read DAL guards and rendering nothing for non-billing roles."
  - "Dashboard billing quick actions and open billing counts are emitted only for roles with billing.read or billing.write."
  - "Billing filters normalize empty select values and support a VOID balance filter so the planned filter UI remains operational."

patterns-established:
  - "Linked billing context helpers return minimal DTOs with hrefs for patient, treatment, and appointment surfaces."
  - "Non-billing roles receive no billing headings, disabled billing teasers, dashboard billing counts, or patient financial panels."

requirements-completed: [BILL-01, BILL-03]

duration: 8 min
completed: 2026-04-27
---

# Phase 07 Plan 03: Restricted Billing Read Experience Summary

**Clinic-scoped billing list/detail routes with role-gated linked panels across patients, treatments, appointments, and dashboard**

## Performance

- **Duration:** 8 min
- **Started:** 2026-04-27T01:56:29Z
- **Completed:** 2026-04-27T02:05:07Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments

- Added `/billing` and `/billing/[id]` Server Component routes backed by the billing DAL, including safe access-denied rendering, filters, responsive list/detail layouts, financial summaries, line items, notes, and status-appropriate action panels.
- Added `getPatientBillingHistory`, `getTreatmentBillingContext`, and `getAppointmentBillingContext` with `billing.read` enforcement, current-clinic validation, write-affordance gating, and safe DTO hrefs.
- Replaced patient billing readiness copy with real billing panels for billing readers only, added treatment/appointment billing context panels, and made dashboard billing readiness/actions/counts visible only to billing-capable roles.

## Task Commits

1. **Task 1: Build compact billing list and detail routes** - `6958cb6` (feat)
2. **Task 2: Wire patient, treatment, appointment, and dashboard billing visibility** - `74d70b8` (feat)

**Plan metadata:** pending final metadata commit

## Files Created/Modified

- `src/app/billing/page.tsx` - Restricted compact billing list with filters, table/mobile cards, empty state, and access-denied notice.
- `src/app/billing/[id]/page.tsx` - Restricted billing detail page with patient/source links, financial summary, line items, notes, and lifecycle actions.
- `src/lib/billing/billing.ts` - Linked billing context helpers and href-bearing billing DTOs.
- `src/lib/validations/billing.ts` - Billing list filter normalization and VOID balance option.
- `src/app/patients/[id]/page.tsx` - Billing history panels only when `getPatientBillingHistory` succeeds.
- `src/app/treatments/[id]/page.tsx` - Treatment billing context with create/view billing affordances for eligible billing roles.
- `src/app/appointments/[id]/page.tsx` - Appointment billing context with appointment-only create affordance where valid.
- `src/lib/dashboard/dashboard-overview.ts` - Billing quick actions and open billing count for billing roles only.

## Decisions Made

- Billing financial context is omitted entirely when `billing.read` fails; pages catch the DAL error and render no billing section instead of disabled financial teasers.
- Treatment create-billing links require `billing.write`, completed treatment status, active patient status, and no existing MVP billing record.
- Appointment-only create-billing links require `billing.write`, active patient status, a past or completed appointment, no completed treatment on the appointment, and no existing appointment-only billing record.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Normalized billing list filter inputs and added VOID balance support**
- **Found during:** Task 1 (Build compact billing list and detail routes)
- **Issue:** Empty select values would be submitted as empty strings and rejected by enum parsing, and the planned `VOID` balance filter was not supported by the validation schema or DAL return type.
- **Fix:** Added preprocessors for optional status/source/balance filters, added `VOID` to balance filters, and updated `listBillingRecords` balance filtering.
- **Files modified:** `src/lib/validations/billing.ts`, `src/lib/billing/billing.ts`
- **Verification:** `npm run lint`, `npx tsc --noEmit --pretty false`, Task 1 acceptance greps
- **Committed in:** `6958cb6`

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** The fix was required for the planned filter UI to operate correctly. No scope expansion beyond Phase 7 billing filters.

## Issues Encountered

- PowerShell in this environment did not support `&&`; the overall verification was rerun with sequential commands and explicit exit checks.

## Known Stubs

None. Stub scan found only Tailwind placeholder CSS and a real search input placeholder, not disconnected UI data.

## User Setup Required

None - no external service configuration required.

## Verification

- `npm run lint` - passed
- `npx tsc --noEmit --pretty false` - passed
- `npx prisma validate` - passed
- Full verification rerun as: `npx prisma validate; npm run lint; npx tsc --noEmit --pretty false` - passed

## Next Phase Readiness

Plan 07-04 can verify billing calculation accuracy, RBAC visibility, audit redaction, workflow linkage, and forbidden payment/insurance scope against these completed read surfaces.

## Self-Check: PASSED

- Created/modified key files exist.
- Task commits `6958cb6` and `74d70b8` exist in git history.

---
*Phase: 07-billing-operations*
*Completed: 2026-04-27*
