---
phase: 04
slug: patient-crm
status: complete
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-25
---

# Phase 04 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | No dedicated test framework installed yet; use lint, TypeScript, Prisma validation, static grep checks, and manual smoke checks |
| **Config file** | none for Vitest/Playwright; `eslint.config.mjs`, `tsconfig.json`, and `prisma.config.ts` exist |
| **Quick run command** | `npm run lint && npx tsc --noEmit && npx prisma validate` |
| **Full suite command** | `npm run lint && npx tsc --noEmit && npx prisma validate` plus the manual Patient CRM RBAC, tenant isolation, archive, and UI smoke checklist below |
| **Estimated runtime** | ~60 seconds for automated checks, manual smoke varies by database state |

---

## Sampling Rate

- **After every task commit:** Run `npm run lint && npx tsc --noEmit && npx prisma validate`
- **After every plan wave:** Run `npm run lint && npx tsc --noEmit && npx prisma validate` plus relevant static grep checks from the Per-Task Verification Map
- **Before `$gsd-verify-work`:** Full suite and manual smoke checklist must be green or explicitly documented as blocked
- **Max feedback latency:** 120 seconds for automated checks

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 1 | PAT-01, PAT-05 | static + Prisma validation | `npx prisma validate && rg "model Patient|enum PatientStatus|clinicId|archivedAt|@@unique\\(\\[clinicId, externalReference\\]\\)" prisma/schema.prisma` | missing until implementation | green |
| 04-01-02 | 01 | 1 | PAT-01, PAT-02, PAT-04, PAT-05 | static + typecheck | `npm run lint && npx tsc --noEmit && rg "patients\\.read|patients\\.write|clinicId: access\\.clinicId|PatientStatus\\.ACTIVE|PatientStatus\\.ARCHIVED|updateMany" src/lib/patients src/lib/validations` | missing until implementation | green |
| 04-01-03 | 01 | 1 | PAT-01 | static + seed verification | `rg "PatientStatus\\.ACTIVE|patient|externalReference" prisma/seed.ts` | existing seed file, patient data missing until implementation | green |
| 04-02-01 | 02 | 2 | PAT-02 | static + route verification | `rg "Search name, phone, email, or chart number|Show archived patients|View patient|listPatients" src/app/patients` | missing until implementation | green |
| 04-02-02 | 02 | 2 | PAT-03 | static + route verification | `rg "Appointments|Treatments|Billing|AI|This section will show linked records after the related module ships|patients\\.read" src/app/patients src/lib/patients` | missing until implementation | green |
| 04-02-03 | 02 | 2 | PAT-02, PAT-03 | dashboard route/readiness verification | `rg "PatientStatus|Active patients|href: \"/patients\"|href: \"/patients/new\"|patients\\.read|patients\\.write|prisma\\.patient\\.count" src/lib/dashboard/dashboard-overview.ts` plus `rg "Patient CRM.*not started|not started.*Patient CRM|patient.*not started|not started.*patient" src/lib/dashboard/dashboard-overview.ts` should return no stale patient queue copy | existing dashboard file, patient links missing until implementation | green |
| 04-03-01 | 03 | 3 | PAT-01, PAT-04, PAT-05 | static + audit verification | `npm run lint && npx tsc --noEmit && rg "PatientFormActionState|fieldErrors|createPatientAction|updatePatientAction|archivePatientAction|writeAuditLog|clinicId: result\\.clinicId|actorMembershipId: result\\.actorMembershipId|entityId: result\\.patientId|action: \"created\"|action: \"updated\"|action: \"archived\"" src/app/patients/actions.ts src/app/patients/_components/patient-form-state.ts` | missing until implementation | green |
| 04-03-02 | 03 | 3 | PAT-01, PAT-04 | static + validation UI verification | `npm run lint && npx tsc --noEmit && rg "useActionState|fieldErrors|Patient record could not be saved\\. Review the highlighted fields and try again\\.|aria-invalid|aria-describedby|Create patient|Save changes|name=\"notes\"" src/app/patients/_components/patient-form-state.ts src/app/patients/_components/patient-form.tsx src/app/patients/new/page.tsx src/app/patients/[id]/edit/page.tsx` | missing until implementation | green |
| 04-03-03 | 03 | 3 | PAT-05 | static + archive UI verification | `rg "archivePatientAction|Archive patient: Archive this patient record\\?|name=\"patientId\"|Archive patient" src/app/patients/[id]/page.tsx` | missing until implementation | green |
| 04-04-01 | 04 | 4 | PAT-01, PAT-02, PAT-03, PAT-04, PAT-05 | full automated gate | `npm run lint && npx tsc --noEmit && npx prisma validate` | applicable after implementation | green |
| 04-04-02 | 04 | 4 | PAT-05 | destructive-delete, audit, tenant, and RBAC guards | `rg "deletePatient|patient\\.delete|patient\\.deleteMany" src prisma` should return no patient deletion implementation; `rg "clinicId: result\\.clinicId|actorMembershipId: result\\.actorMembershipId|entityId: result\\.patientId" src/app/patients/actions.ts` should return patient audit identifiers | applicable after implementation | green |
| 04-04-03 | 04 | 4 | PAT-02, PAT-03, PAT-04, PAT-05 | downstream boundary + manual smoke sign-off | `rg "This section will show linked records after the related module ships\\." src/app/patients/[id]/page.tsx && rg "^Manual smoke checklist result: (completed|blocked)" .planning/phases/04-patient-crm/04-VALIDATION.md` | applicable after implementation | green |

*Status: pending, green, red, flaky*

---

## Automated Safety Guard Results

2026-04-26: Task 04-04 destructive-delete, audit-redaction, tenant, and RBAC guards passed.

- Destructive delete guard: no `deletePatient`, `patient.delete`, or `patient.deleteMany` implementation exists under `src` or `prisma`.
- Tenant guard: patient route and DAL code has no ID-only `findUnique({ where: { id } })` lookup; patient reads and mutations use active membership `clinicId` scoping.
- RBAC guard: `src/lib/patients/patients.ts` enforces both `patients.read` and `patients.write` through `requireCapability`.
- Audit guard: patient create, update, and archive writes include `clinicId`, `actorMembershipId`, and `entityId`, with metadata limited to `changedFields`, `previousStatus`, and `newStatus`.
- Lifecycle guard: no delete, restore, or `RESTORED` patient UI/status path exists in Phase 4.

---

## Wave 0 Requirements

- [ ] `tests/patients/patient-validations.test.ts` - deferred until Vitest is authorized; would cover patient validation, external reference normalization, and archived edit blocking.
- [ ] `tests/patients/patient-dal.test.ts` - deferred until a test database harness is authorized; would cover clinic scoping, search defaults, and archive behavior.
- [ ] `tests/patients/patient-routes.spec.ts` - deferred until Playwright is authorized; would cover list/detail/create/edit/archive UI paths.
- [ ] Framework installation remains deferred by project direction; Phase 4 plans must not add Vitest or Playwright unless the project docs are updated first.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| UI smoke: writer role creates a demo patient | PAT-01 | No browser test runner installed | Sign in as a seeded owner/dentist/receptionist, open `/patients/new`, submit clearly synthetic data, and confirm redirect notice says `Patient record created.` without echoing sensitive values |
| Tenant isolation smoke: default patient list is clinic-scoped and hides archived records | PAT-02 | No automated tenant database harness installed | Seed or create at least one active and one archived demo patient; open `/patients` and confirm only active patients appear unless `Show archived patients` is selected; confirm no global or cross-clinic patient search is exposed |
| Patient detail shows readiness panels only | PAT-03 | No browser test runner installed | Open `/patients/[id]` and confirm Appointments, Treatments, Billing, and AI sections use `This section will show linked records after the related module ships.` with no fake counts or disabled future links |
| RBAC smoke: read-only role cannot mutate patients | PAT-04, PAT-05 | No automated auth role harness installed | Sign in as a role with `patients.read` but not `patients.write`; confirm create/edit/archive controls are absent and direct POST/action attempts fail server-side |
| Archive behavior smoke: archive is non-destructive and redacted | PAT-05 | No automated audit assertions installed | Archive an active demo patient, confirm status becomes `ARCHIVED`, `archivedAt` is set, patient remains in archived view, no delete/restore controls appear, and the audit event includes `clinicId`, `actorMembershipId`, `entityId`, status tokens, and changed field names only |

## Manual Smoke Result

Update this result before Phase 4 final sign-off:

Manual smoke checklist result: completed - browser smoke verified Patient CRM list, create, detail, archive, archived filter, and billing-admin read-only RBAC behavior.

2026-04-26: Automated and static validation passed, including RBAC token checks, tenant-scoped DAL checks, archive-only lifecycle checks, audit-redaction checks, and downstream-boundary checks.

2026-04-26: Human browser smoke completed. Evidence included successful `/patients`, `/patients/new`, create redirect, patient detail, archive action, archived filter, and read-only billing-admin access checks. Billing admin could load patient list/detail while direct edit access was denied by `requireCapability`, confirming server-side RBAC.

Allowed final values:

- `Manual smoke checklist result: completed` - RBAC smoke, tenant isolation smoke, archive behavior smoke, and UI smoke all passed.
- `Manual smoke checklist result: blocked - <specific blocker>` - include the blocker, impacted requirement, and whether automated/static checks still passed.

---

## Validation Sign-Off

- [x] All tasks have automated static verification or documented manual-only verification
- [x] Sampling continuity: no plan wave completes without `npm run lint && npx tsc --noEmit && npx prisma validate`
- [x] Wave 0 gaps are explicit and deferred by current project testing direction
- [x] No watch-mode flags
- [x] Feedback latency < 120s for automated checks
- [x] `nyquist_compliant: true` set in frontmatter after automated and manual checks pass or accepted gaps are documented

**Approval:** complete - automated/static validation and human browser smoke passed.
