---
phase: 04-patient-crm
verified: 2026-04-26T06:18:49Z
status: human_needed
score: 7/7 automated must-haves verified
human_verification:
  - test: "RBAC smoke"
    expected: "Read/write roles see only permitted Patient CRM controls; direct mutation attempts without patients.write fail server-side."
    why_human: "No interactive authenticated browser session or equivalent role harness is available in this executor context."
  - test: "Tenant isolation smoke"
    expected: "Patient list, detail, create, edit, and archive operate only on active clinic records; no cross-clinic patient search appears."
    why_human: "No authenticated multi-tenant browser or database role harness is available for end-to-end confirmation."
  - test: "Archive behavior smoke"
    expected: "Archiving sets ARCHIVED plus archivedAt, keeps the patient in archived view, and exposes no delete or restore controls."
    why_human: "Requires authenticated UI flow plus database/audit observation after mutation."
  - test: "UI smoke"
    expected: "/patients, /patients/new, /patients/[id], and /patients/[id]/edit render required copy, safe validation errors, and no sensitive values in global notices."
    why_human: "Visual/browser behavior cannot be completed from static code checks alone."
---

# Phase 4: Patient CRM Verification Report

**Phase Goal:** Create the clinic-scoped patient lifecycle foundation used by later operational modules.
**Verified:** 2026-04-26T06:18:49Z
**Status:** human_needed
**Re-verification:** No - initial verification

## Goal Achievement

Automated/static verification supports the phase goal. The remaining blocker is manual UAT: `04-VALIDATION.md` explicitly records manual smoke as blocked because this executor lacks an interactive authenticated browser session or equivalent role/tenant harness.

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Patient records are clinic-owned, archive-only lifecycle records seeded with synthetic data. | Verified | `prisma/schema.prisma:112` defines `model Patient`; `clinicId` and archive state are present at `prisma/schema.prisma:114`, `prisma/schema.prisma:124`, `prisma/schema.prisma:129`; synthetic seeds are in `prisma/seed.ts:53`. |
| 2 | Authorized staff can search and list patients within the current clinic, with archived hidden by default. | Verified | `/patients` calls `listPatients` at `src/app/patients/page.tsx:83`; DAL uses `requireCapability("patients.read")` at `src/lib/patients/patients.ts:311`, `clinicId: access.clinicId` at `src/lib/patients/patients.ts:332`, and default `PatientStatus.ACTIVE` filtering at `src/lib/patients/patients.ts:333`. |
| 3 | Authorized staff can view patient detail with honest downstream operational readiness. | Verified | Detail route calls `getPatientDetail` at `src/app/patients/[id]/page.tsx:124`; readiness panels appear exactly four times at `src/app/patients/[id]/page.tsx:240`, `:246`, `:252`, and `:258`. |
| 4 | Write flows create and update patients through strict validation, RBAC, and tenant-scoped DAL mutations. | Verified | Create/update pages use actions and form data at `src/app/patients/new/page.tsx:32` and `src/app/patients/[id]/edit/page.tsx:41`; actions pre-validate at `src/app/patients/actions.ts:96` and `:123`; DAL write guards are at `src/lib/patients/patients.ts:408` and `:434`. |
| 5 | Archive is non-destructive, audited, and leaves archived status visible. | Verified | Archive uses `updateMany` with `PatientStatus.ARCHIVED` and `archivedAt` at `src/lib/patients/patients.ts:492`; action writes redacted audit metadata at `src/app/patients/actions.ts:158`; detail notice is at `src/app/patients/[id]/page.tsx:199`. |
| 6 | Dashboard exposes Patient CRM only through capability-aware links and clinic-scoped counts. | Verified | Dashboard patient count uses `prisma.patient.count` with `clinicId` and `PatientStatus.ACTIVE` at `src/lib/dashboard/dashboard-overview.ts:379`; quick actions are gated at `src/lib/dashboard/dashboard-overview.ts:320` and `:328`. |
| 7 | Phase validation records automated checks and preserves manual smoke blocker honestly. | Verified | `04-VALIDATION.md:93` records `Manual smoke checklist result: blocked`; `04-VALIDATION.md:111` leaves `nyquist_compliant` unchecked and `04-VALIDATION.md:113` approval blocked. |

**Score:** 7/7 automated truths verified; human smoke remains required.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `prisma/schema.prisma` | Patient enums/model, clinic relation, archive fields, tenant/search indexes | Verified | `gsd-tools verify artifacts` passed; Prisma validation passed. |
| `src/lib/validations/patient.ts` | Strict search/create/update/archive schemas | Verified | Exports all required schemas at `src/lib/validations/patient.ts:58`, `:63`, `:68`, `:74`; contact method rule at `:55`. |
| `src/lib/patients/patients.ts` | Server-only, RBAC-checked, clinic-scoped patient DAL | Verified | `import "server-only"` and `requireCapability` guards; no patient `findUnique({ id })`, `delete`, or `deleteMany` path found. |
| `prisma/seed.ts` | Synthetic clinic-scoped demo patients | Verified | Four demo identifiers and archived seed record found at `prisma/seed.ts:55`, `:72`, `:89`, `:106`; `.local` emails and `+1-555` phones used. |
| `src/app/patients/page.tsx` | Patient directory/search route | Verified | Calls DAL and renders required search/filter/action copy. |
| `src/app/patients/[id]/page.tsx` | Patient detail with archive form and readiness panels | Verified | Calls DAL, wires `archivePatientAction`, renders four readiness panels only. |
| `src/app/patients/actions.ts` | Create/update/archive Server Actions with redacted audit writes | Verified | Delegates to DAL and writes audit metadata limited to `changedFields`, `previousStatus`, and `newStatus`. |
| `src/app/patients/_components/patient-form.tsx` | Shared create/edit form with inline validation | Verified | Uses `useActionState`, field errors, ARIA attributes, exact form field names, and plain 500-character notes textarea. |
| `src/app/patients/new/page.tsx` | Dedicated create page | Verified | Server Component using `createPatientAction` and `PatientForm`. |
| `src/app/patients/[id]/edit/page.tsx` | Dedicated edit page | Verified | Server Component using `getPatientFormData`, which denies archived records in the DAL. |
| `src/lib/dashboard/dashboard-overview.ts` | Patient CRM dashboard readiness and quick actions | Verified | Patient module available, patient quick actions capability-gated, active patient count clinic-scoped. |
| `.planning/phases/04-patient-crm/04-VALIDATION.md` | Automated validation and manual smoke status | Verified | Static validation green; manual smoke blocked, not falsely passed. |

### Key Link Verification

| From | To | Via | Status | Details |
|---|---|---|---|---|
| Patient routes | Patient DAL | `listPatients`, `getPatientDetail`, `getPatientFormData` | Verified | Route imports/calls found in `src/app/patients/page.tsx`, `src/app/patients/[id]/page.tsx`, and `src/app/patients/[id]/edit/page.tsx`. |
| Patient DAL | Auth guard | `requireCapability("patients.read" / "patients.write")` | Verified | Six guard calls found in `src/lib/patients/patients.ts`. |
| Patient DAL | Prisma | `prisma.patient.*` with `clinicId: access.clinicId` | Verified | `findMany`, `findFirst`, `create`, and `updateMany` are clinic-scoped. |
| Patient actions | Patient DAL | `createPatient`, `updatePatient`, `archivePatient` | Verified | Delegation at `src/app/patients/actions.ts:102`, `:132`, and `:153`. |
| Patient actions | Audit logging | `writeAuditLog` with redacted metadata | Verified | Audit writes include `clinicId`, `actorMembershipId`, and `entityId`; no sensitive patient fields in metadata. |
| Dashboard | Patient data | `prisma.patient.count` | Verified | Count is scoped by `access.clinicId` and `PatientStatus.ACTIVE`. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|---|---|---|---|---|
| `src/app/patients/page.tsx` | `data.patients` | `listPatients` -> `prisma.patient.findMany` | Yes | Flowing |
| `src/app/patients/[id]/page.tsx` | `patient` | `getPatientDetail` -> `prisma.patient.findFirst` scoped by id and clinic | Yes | Flowing |
| `src/app/patients/[id]/edit/page.tsx` | `patient` | `getPatientFormData` -> `prisma.patient.findFirst` scoped by id and clinic | Yes | Flowing |
| `src/app/patients/actions.ts` | mutation results | Server Actions -> DAL mutations -> Prisma create/updateMany | Yes | Flowing |
| `src/lib/dashboard/dashboard-overview.ts` | `activePatientCount` | `prisma.patient.count` scoped by clinic/status | Yes | Flowing |
| `prisma/seed.ts` | `demoPatients` | Static synthetic seed rows upserted by `clinicId_externalReference` | Yes | Flowing |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Lint passes | `npm run lint` | Exit 0 | Pass |
| TypeScript passes | `npx tsc --noEmit` | Exit 0 | Pass |
| Prisma schema is valid | `npx prisma validate` | Exit 0 | Pass |
| Required artifacts are substantive | `gsd-tools verify artifacts` for 04-01 through 04-04 plans | All artifact checks passed | Pass |
| No destructive patient delete path | `rg "deletePatient|patient\\.delete|patient\\.deleteMany" src prisma` | No patient deletion implementation found | Pass |
| No ID-only patient lookup path | `rg "findUnique\\(\\{\\s*where:\\s*\\{\\s*id" src/lib/patients src/app/patients` | No matches | Pass |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| PAT-01 | 04-01, 04-03, 04-04 | Authorized staff can create patient records using demo-only data | Automated verified; human smoke pending | Create action/page/form/DAL exist; synthetic seed data present. Manual create flow still needs authenticated browser smoke. |
| PAT-02 | 04-01, 04-02, 04-04 | Authorized staff can search and list patients within the current clinic | Automated verified; human smoke pending | `/patients` calls `listPatients`; DAL filters by `clinicId` and hides archived by default. Manual tenant smoke pending. |
| PAT-03 | 04-01, 04-02, 04-04 | Authorized staff can view patient detail with linked operational context | Automated verified; human smoke pending | Detail route calls `getPatientDetail` and renders Phase 5-8 readiness panels without fake downstream data. Manual UI smoke pending. |
| PAT-04 | 04-01, 04-03, 04-04 | Authorized staff can update patient profile fields within permitted scope | Automated verified; human smoke pending | Edit page uses `getPatientFormData`; DAL requires `patients.write`, blocks archived records, and updates permitted fields only. Manual RBAC smoke pending. |
| PAT-05 | 04-01, 04-03, 04-04 | Authorized staff can archive patient records without destructive deletion | Automated verified; human smoke pending | Archive action/DAL update status and `archivedAt`; no delete path found; audit metadata redacted. Manual archive/audit smoke pending. |

No Phase 4 PAT requirement is orphaned: PAT-01 through PAT-05 all appear in plan frontmatter and in `.planning/REQUIREMENTS.md`.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|---|---:|---|---|---|
| `src/app/patients/page.tsx` | 129 | `placeholder=` search input copy | Info | Required UI copy, not a stub. |
| `src/app/patients/_components/patient-form.tsx` | 35, 38 | Tailwind `placeholder:` class names | Info | Styling only, not placeholder implementation. |
| `src/app/patients/[id]/page.tsx` | 36 | `return null` in invalid success-token helper | Info | Safe branch for unsupported query status, not an empty component. |
| `prisma/seed.ts` | 323 | `console.error` on seed failure | Info | Existing seed diagnostic; no application patient action logging found. |

No blocker anti-patterns were found in Patient CRM code.

### Human Verification Required

### 1. RBAC Smoke

**Test:** Sign in as write-capable and read-only roles; confirm controls match capabilities and direct create/edit/archive attempts without `patients.write` fail server-side.
**Expected:** Write roles can use create/edit/archive; read-only roles cannot see controls and cannot mutate by direct action.
**Why human:** Requires authenticated role/session harness not available here.

### 2. Tenant Isolation Smoke

**Test:** With active and archived demo patients in at least one clinic, open list/detail/create/edit/archive flows and verify only current-clinic records appear or mutate.
**Expected:** No global or cross-clinic patient data is exposed; archived patients are hidden unless explicitly selected.
**Why human:** Requires authenticated tenant/session switching or equivalent database harness.

### 3. Archive Behavior Smoke

**Test:** Archive an active demo patient through the UI, then inspect detail/list/audit state.
**Expected:** Patient becomes `ARCHIVED`, `archivedAt` is set, patient remains available in archived view, no delete/restore controls appear, and audit metadata remains redacted.
**Why human:** Requires stateful browser mutation and post-action observation.

### 4. UI Smoke

**Test:** Open `/patients`, `/patients/new`, `/patients/[id]`, and `/patients/[id]/edit`.
**Expected:** Required copy, validation error behavior, success notices, and readiness panels render correctly without sensitive values in global notices.
**Why human:** Visual/browser behavior cannot be fully proven by static checks.

### Gaps Summary

No code gaps were found against the automated/static Patient CRM contract. The phase should not be marked fully accepted until the documented manual smoke blocker is cleared through an authenticated browser session or equivalent role/tenant harness.

---

_Verified: 2026-04-26T06:18:49Z_
_Verifier: Claude (gsd-verifier)_
