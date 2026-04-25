---
phase: 04-patient-crm
plan: "01"
subsystem: database
tags: [prisma, postgres, zod, rbac, patient-crm]

requires:
  - phase: 01-foundation-and-clinic-settings
    provides: tenant-safe Prisma foundation, demo clinic seed, current clinic context
  - phase: 02-staff-roles-and-rbac
    provides: static capability model and requireCapability guard
provides:
  - Clinic-scoped Patient Prisma model with ACTIVE and ARCHIVED lifecycle
  - Strict server-only patient validation schemas for search, create, update, and archive inputs
  - Server-only capability-checked patient DAL with minimized DTOs
  - Synthetic demo patient seed records scoped to the demo clinic
affects: [patient-crm, appointments, treatments, billing, ai-assistant, audit-logs]

tech-stack:
  added: []
  patterns:
    - Prisma clinic-owned model with clinicId indexes and archive-only lifecycle
    - Server-only DAL functions that enforce capabilities before Prisma access
    - Zod 4 strict schemas with normalized optional text inputs

key-files:
  created:
    - src/lib/validations/patient.ts
    - src/lib/patients/patients.ts
  modified:
    - prisma/schema.prisma
    - prisma/seed.ts

key-decisions:
  - "Patient removal is represented only by PatientStatus.ARCHIVED plus archivedAt; no destructive patient delete path was added."
  - "Patient reads and mutations are centralized in a server-only DAL that enforces patients.read or patients.write and returns explicit DTOs."
  - "Seed patients use synthetic .local contact data and clinic-scoped external references."

patterns-established:
  - "Patient DAL pattern: requireCapability, clinicId-scoped Prisma queries, select-only DTOs, and safe mutation result tokens."
  - "Patient validation pattern: strict Zod schemas normalize optional fields before service-layer persistence."

requirements-completed: [PAT-01, PAT-02, PAT-03, PAT-04, PAT-05]

duration: 10 min
completed: 2026-04-25
---

# Phase 04 Plan 01: Patient CRM Foundation Summary

**Clinic-scoped patient schema, strict patient input contracts, capability-checked DAL functions, and synthetic demo patient seeds**

## Performance

- **Duration:** 10 min
- **Started:** 2026-04-25T16:57:51Z
- **Completed:** 2026-04-25T17:07:25Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Added `PatientStatus`, `PatientSex`, and a clinic-owned `Patient` model with archive state and tenant/search indexes.
- Added strict server-only Zod contracts for patient search, create, update, and archive inputs.
- Added server-only patient DAL functions for list, detail, form data, create, update, and archive workflows with RBAC and clinic scoping.
- Added four synthetic demo patient records, including one archived patient retained by status and `archivedAt`.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add clinic-scoped Patient schema** - `5d55013` (feat)
2. **Task 2: Create strict patient validations and server-only DAL** - `435a611` (feat)
3. **Task 3: Seed synthetic demo patients** - `38167d1` (feat)

**Plan metadata:** pending final commit

## Files Created/Modified

- `prisma/schema.prisma` - Adds Patient enums, Patient model, Clinic relation, and tenant/search indexes.
- `src/lib/validations/patient.ts` - Adds strict server-only Zod validation schemas and inferred input types.
- `src/lib/patients/patients.ts` - Adds server-only patient DTOs and capability-checked DAL functions.
- `prisma/seed.ts` - Adds synthetic demo patient records scoped to the demo clinic.

## Decisions Made

- Patient records are archive-only in Phase 4: `ARCHIVED` plus `archivedAt`, with no destructive delete service or schema lifecycle field.
- Patient services use the existing membership-backed clinic context and static capability model rather than route-local role checks.
- Patient seed data is clearly synthetic, uses `.local` email addresses, and is upserted by `clinicId_externalReference`.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed Task 2 TypeScript typing issues before commit**
- **Found during:** Task 2 (Create strict patient validations and server-only DAL)
- **Issue:** Initial Zod refinement metadata used a readonly path type, and the DAL persistence helper returned an overly broad Prisma update type.
- **Fix:** Changed refinement metadata to a mutable path shape and introduced an explicit `PatientEditableData` type for create/update persistence.
- **Files modified:** `src/lib/validations/patient.ts`, `src/lib/patients/patients.ts`
- **Verification:** `npx tsc --noEmit` passed through the redirected npm cache; local `tsc` also passed.
- **Committed in:** `435a611`

**2. [Rule 3 - Blocking] Worked around npm cache failure on full C: drive**
- **Found during:** Task 2 verification
- **Issue:** Plain `npx prisma generate` and `npm run lint` initially failed with `ENOSPC` because the default npm cache/log path on `C:` had zero free bytes.
- **Fix:** Used the checked-in local Prisma binary for generation and then ran npm/npx verification with a temporary workspace npm cache that was removed after each run.
- **Files modified:** None
- **Verification:** Full plan gate passed: `npm run lint`, `npx tsc --noEmit`, and `npx prisma validate`.
- **Committed in:** N/A, environment workaround only

---

**Total deviations:** 2 auto-fixed (1 bug, 1 blocking)
**Impact on plan:** Both fixes preserved the intended scope. No product behavior beyond the planned Patient CRM foundation was added.

## Issues Encountered

- The system `C:` drive reported zero free bytes, which blocked npm's default cache/log writes. Verification succeeded by redirecting npm cache writes to a temporary workspace directory and removing it afterward.

## Known Stubs

None - no placeholder UI, mock-only DAL returns, or unresolved TODO/FIXME stubs were introduced.

## User Setup Required

None - no external service configuration required.

## Verification

- `npm run lint` passed with temporary npm cache redirection.
- `npx tsc --noEmit` passed with temporary npm cache redirection.
- `npx prisma validate` passed with temporary npm cache redirection.
- Required `rg` checks passed for schema, DAL/validation, and seed artifacts.

## Next Phase Readiness

Ready for Plan 04-02 to build Patient CRM server actions and UI routes on top of the schema, validations, and DAL created here.

## Self-Check: PASSED

- Confirmed summary and all key created/modified files exist.
- Confirmed task commits exist in git history: `5d55013`, `435a611`, `38167d1`.

---
*Phase: 04-patient-crm*
*Completed: 2026-04-25*
