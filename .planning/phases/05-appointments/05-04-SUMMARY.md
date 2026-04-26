---
phase: 05-appointments
plan: "04"
subsystem: testing
tags: [appointments, validation, rbac, audit, uat]

requires:
  - phase: 05-appointments
    provides: Appointment schema, lifecycle workflows, schedule views, patient panels, and dashboard links
provides:
  - Static appointment contract verifier for Phase 5 safety and scope rules
  - Updated automated validation evidence for lint, Prisma, typecheck, route smoke, and static verification
  - Human UAT approval for appointment lifecycle, permissions, settings integration, overlap checks, and audit redaction
  - Closed-day clinic business-hours parser fix for seeded settings with null Sunday times
affects: [05-appointments, 06-treatments, 07-billing-operations, 09-audit-log-experience]

tech-stack:
  added: []
  patterns:
    - Node built-in static verifier for high-risk healthcare workflow contracts
    - Manual UAT approval captured in phase validation evidence before phase completion
    - Optional clinic settings parser fields normalize null persisted values to undefined

key-files:
  created:
    - scripts/verify-appointments-static.mjs
    - .planning/phases/05-appointments/05-04-SUMMARY.md
  modified:
    - .planning/phases/05-appointments/05-VALIDATION.md
    - src/lib/appointments/appointments.ts
    - src/lib/appointments/lifecycle.ts
    - src/lib/dashboard/dashboard-overview.ts
    - src/lib/validations/clinic-settings.ts

key-decisions:
  - "Phase 5 uses lint, Prisma validation, typecheck, static contract verification, route fetches, and human smoke approval as the verification stack until Vitest and Playwright are authorized."
  - "Closed clinic days may persist null openTime and closeTime values; optional settings schemas normalize null to undefined while open days still require concrete times."
  - "Appointment UAT approval is recorded in 05-VALIDATION.md before phase-level verification."

patterns-established:
  - "Static verifier scripts should fail on forbidden deferred scope and unsafe audit patterns."
  - "Human UAT approval belongs in the phase validation artifact with the approval date and any follow-up fix commits."
  - "Persisted JSON settings may contain nulls from seed or database storage and should be normalized at validation boundaries."

requirements-completed: [APT-01, APT-02, APT-03, APT-04]

duration: 18min
completed: 2026-04-27
---

# Phase 05 Plan 04: Appointment Validation Summary

**Appointment lifecycle verification with static safety checks, route smoke evidence, human UAT approval, and closed-day settings parser hardening**

## Performance

- **Duration:** 18 min
- **Started:** 2026-04-26T13:20:00Z
- **Completed:** 2026-04-27T00:18:00+06:00
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments

- Added `scripts/verify-appointments-static.mjs` to verify appointment status tokens, tenant filters, RBAC checks, audit action strings, UI wiring, and absence of deferred scheduling scope.
- Updated `05-VALIDATION.md` with automated evidence for lint, Prisma validation, static verifier, typecheck, route fetches, and Phase 5 safety contracts.
- Fixed surfaced appointment smoke issues, including route/type defects and the closed-day business-hours parser error from seeded Sunday null times.
- Captured human UAT approval for the Phase 5 appointment lifecycle, RBAC, settings integration, overlap validation, tenant boundary, and audit redaction checks.

## Task Commits

Each task and follow-up fix was committed atomically:

1. **Task 1: Create a static appointment contract verifier** - `73ae81f` (test)
2. **Task 2: Run automated validation and update Phase 5 validation evidence** - `2a5222a` (docs)
3. **Smoke route fix: unblock appointment smoke routes** - `e7a9060` (fix)
4. **Typecheck fix: resolve appointment typecheck defects** - `5a6ec53` (fix)
5. **UAT follow-up: allow closed-day null business hours** - `cc1b0cd` (fix)

## Files Created/Modified

- `scripts/verify-appointments-static.mjs` - Static appointment safety and scope verifier.
- `.planning/phases/05-appointments/05-VALIDATION.md` - Automated evidence, safety evidence, and UAT approval record.
- `src/lib/appointments/appointments.ts` - Smoke and typecheck corrections for appointment route behavior.
- `src/lib/appointments/lifecycle.ts` - Lifecycle typing corrections surfaced by typecheck.
- `src/lib/dashboard/dashboard-overview.ts` - Appointment dashboard smoke route correction.
- `src/lib/validations/clinic-settings.ts` - Normalizes null optional settings values for closed business days.

## Decisions Made

- Kept the hard automated gate as `npm run lint`, `npx prisma validate`, `npx tsc --noEmit --pretty false`, and `node scripts/verify-appointments-static.mjs`.
- Treated human browser smoke as required before Phase 5 completion because no Playwright suite is authorized yet.
- Fixed the closed-day parser at the shared settings validation boundary so seeded and persisted closed-day null values remain valid without weakening open-day requirements.

## Deviations from Plan

### Auto-fixed Issues

**1. Appointment smoke route defects**
- **Found during:** Task 2 route smoke
- **Issue:** Appointment routes needed small corrections before route fetches could prove the smoke path.
- **Fix:** Updated appointment and dashboard code.
- **Files modified:** `src/lib/appointments/appointments.ts`, `src/lib/dashboard/dashboard-overview.ts`
- **Verification:** Route fetches and automated gates passed.
- **Committed in:** `e7a9060`

**2. Appointment typecheck defects**
- **Found during:** Task 2 typecheck
- **Issue:** `npx tsc --noEmit --pretty false` surfaced appointment typing defects after generated Next.js types were healthy.
- **Fix:** Corrected lifecycle and appointment types.
- **Files modified:** `src/lib/appointments/appointments.ts`, `src/lib/appointments/lifecycle.ts`, `.planning/phases/05-appointments/05-VALIDATION.md`
- **Verification:** Typecheck passed.
- **Committed in:** `5a6ec53`

**3. Closed-day business-hours parser defect**
- **Found during:** Human UAT appointment creation
- **Issue:** Seeded Sunday settings store `openTime: null` and `closeTime: null`; the shared settings schema accepted undefined optional values but rejected persisted nulls.
- **Fix:** Normalized null optional values to undefined in clinic settings validation.
- **Files modified:** `src/lib/validations/clinic-settings.ts`
- **Verification:** Lint, Prisma validation, typecheck, static verifier, and `/appointments/new` route fetch passed.
- **Committed in:** `cc1b0cd`

---

**Total deviations:** 3 auto-fixed
**Impact on plan:** All fixes were required to complete the validation gate and preserve the intended Phase 5 scope.

## Issues Encountered

- The executor checkpoint signal did not return, so completion was verified through git commits, filesystem artifacts, static verifier output, and route smoke evidence.
- Human UAT found a real settings parser edge case for closed business days; fixed and verified before accepting approval.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Phase 6 Treatments can rely on appointment records, appointment detail links, clinic-scoped patient history, RBAC-gated schedule reads, and redacted appointment audit events. Future treatment workflows should preserve appointment links without broadening appointment mutation permissions.

## Self-Check: PASSED

- Confirmed summary and validation artifacts exist.
- Confirmed commits `73ae81f`, `2a5222a`, `e7a9060`, `5a6ec53`, and `cc1b0cd` exist in git history.
- Confirmed `npm run lint`, `npx prisma validate`, `npx tsc --noEmit --pretty false`, and `node scripts/verify-appointments-static.mjs` passed after UAT fix.

---
*Phase: 05-appointments*
*Completed: 2026-04-27*
