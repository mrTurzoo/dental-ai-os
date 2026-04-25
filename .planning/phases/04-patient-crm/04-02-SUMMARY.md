---
phase: 04-patient-crm
plan: "02"
subsystem: patient-crm
tags: [patient-crm, dashboard, rbac, server-components, prisma]

requires:
  - phase: 04-patient-crm
    provides: Patient schema, validation, DAL, and seed data from plan 04-01
provides:
  - Server-rendered patient directory route
  - Server-rendered patient detail route with downstream readiness panels
  - Dashboard Patient CRM availability, quick actions, and active patient count
affects: [patient-crm, dashboard]

tech-stack:
  added: []
  patterns:
    - Patient routes call the server-only patient DAL instead of importing Prisma
    - Patient create/edit navigation is hidden unless DAL/capability checks allow writes
    - Dashboard patient navigation is capability-gated and backed by clinic-scoped counts

key-files:
  created:
    - src/app/patients/page.tsx
    - src/app/patients/[id]/page.tsx
    - .planning/phases/04-patient-crm/04-02-SUMMARY.md
  modified:
    - src/lib/dashboard/dashboard-overview.ts

key-decisions:
  - "Keep patient list/detail as Server Components backed by the Phase 4 patient DAL."
  - "Expose Patient CRM dashboard routes only through capability-gated quick actions."
  - "Leave archive action UI wiring to Plan 04-03 while preserving a visible implementation TODO and no broken import."

requirements-completed: [PAT-02, PAT-03]

duration: 9 min
completed: 2026-04-25
---

# Phase 04 Plan 02: Patient CRM Read Routes Summary

**Clinic-scoped patient directory and detail routes with role-aware dashboard availability**

## Performance

- **Duration:** 9 min
- **Started:** 2026-04-25T17:14:26Z
- **Completed:** 2026-04-25T17:23:11Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments

- Added `/patients` as a server-rendered compact patient directory.
- Wired list search to `listPatients()` with server-side query parsing for `q` and explicit `archived=1` filtering.
- Rendered a desktop table and mobile stacked records with `View patient` links and permission-aware `Add patient` navigation.
- Added `/patients/[id]` as a server-rendered patient detail page backed by `getPatientDetail()`.
- Added profile summary fields, safe read-only and archived notices, success notices, and four honest downstream readiness panels.
- Updated the dashboard DAL so Patient CRM is `available`, patient quick actions are capability-gated, and active patient count is clinic-scoped.

## Task Commits

1. **Task 1: Build the compact patient directory route** - `67e2f1e` (feat)
2. **Task 2: Build patient detail with readiness panels** - `8c51b29` (feat)
3. **Task 3: Mark Patient CRM available on the dashboard** - `024061c` (feat)

## Files Created/Modified

- `src/app/patients/page.tsx` - Patient directory route with search, archived filter, responsive table/mobile layout, and write-gated create link.
- `src/app/patients/[id]/page.tsx` - Patient detail route with profile summary, safe notices, edit link gating, and downstream readiness panels.
- `src/lib/dashboard/dashboard-overview.ts` - Dashboard patient availability, quick actions, and active patient count.
- `.planning/phases/04-patient-crm/04-02-SUMMARY.md` - Records Phase 04 Plan 02 execution results.

## Decisions Made

- Used the existing patient DAL as the route boundary for patient reads to preserve tenant isolation and capability checks.
- Kept dashboard route links limited to `/patients` and `/patients/new`; future appointment, treatment, billing, AI, and audit routes remain readiness text only.
- Added patient count through `prisma.patient.count({ where: { clinicId: access.clinicId, status: PatientStatus.ACTIVE } })` inside the dashboard DAL.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Rerouted verification temp/cache output off full C: drive**
- **Found during:** Task 2 verification
- **Issue:** `npm run lint` first hit Node heap exhaustion, then npm failed with `ENOSPC` because C: had zero free bytes for npm log/cache output.
- **Fix:** Re-ran verification with `NODE_OPTIONS=--max-old-space-size=4096` and workspace-local npm/temp folders on E:, then removed those generated folders after verification.
- **Files modified:** None
- **Verification:** `npm run lint`, `tsc --noEmit`, `prisma validate`, and plan `rg` checks passed with redirected temp/cache.
- **Commit:** Not applicable; environment-only fix

**Total deviations:** 1 auto-fixed blocking issue.
**Impact:** No product behavior change. Verification required environment rerouting because the host C: drive was full.

## Issues Encountered

None blocking after the verification environment was rerouted.

## Verification

- `npm run lint` - passed with npm cache/temp redirected to workspace-local folders on E:
- `tsc --noEmit` - passed
- `prisma validate` - passed
- Static checks confirmed `/patients` contains required search, archived filter, `View patient`, `/patients/new`, and `listPatients` wiring.
- Static checks confirmed `/patients/[id]` contains `getPatientDetail`, safe notices, edit gating, and exactly four downstream readiness panel body strings.
- Static checks confirmed dashboard Patient CRM links, active patient count, `PatientStatus.ACTIVE`, and clinic-scoped patient count query.

## Known Stubs

- `src/app/patients/[id]/page.tsx:160` - `TODO(04-03): wire archivePatientAction form here` is intentional because Plan 04-03 adds the archive action. The current detail page does not import or render a broken archive mutation control.

## User Setup Required

None.

## Next Phase Readiness

Plan 04-03 can add create/edit/archive actions and forms against the existing patient DAL while preserving the read routes and dashboard links from this plan.

## Self-Check: PASSED

- Found summary file: `.planning/phases/04-patient-crm/04-02-SUMMARY.md`
- Found task commits: `67e2f1e`, `8c51b29`, `024061c`
- Verified key files exist: `src/app/patients/page.tsx`, `src/app/patients/[id]/page.tsx`, `src/lib/dashboard/dashboard-overview.ts`

---
*Phase: 04-patient-crm*
*Completed: 2026-04-25*
