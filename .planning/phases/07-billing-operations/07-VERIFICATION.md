---
phase: 07-billing-operations
verified: 2026-04-27T09:01:28Z
status: human_needed
score: 12/12 must-haves verified
human_verification:
  - test: "Role-switched billing visibility UAT"
    expected: "Owner and billing admin can see billing routes and panels; dentist, receptionist, and dental assistant do not see billing routes, patient financial panels, dashboard billing counts, or disabled financial teasers."
    why_human: "Requires browser session checks under multiple seeded roles."
  - test: "Billing workflow runtime UAT"
    expected: "Billing admin can create a draft from a completed same-clinic treatment or eligible appointment, issue it, update payment to PARTIALLY_PAID and PAID, and cannot create a duplicate treatment-linked billing record."
    why_human: "Requires a seeded PostgreSQL database and end-to-end form submission."
  - test: "Persisted billing audit row inspection"
    expected: "Billing audit rows contain action/entity/status tokens and changed field names only, without patient names, line-item descriptions, notes, totals, amounts paid, balances, or snapshots."
    why_human: "Static code verifies redaction shape, but persisted rows need DB inspection after real mutations."
---

# Phase 7: Billing Operations Verification Report

**Phase Goal:** Add billing records, line items, totals, and tighter financial permissions.
**Verified:** 2026-04-27T09:01:28Z
**Status:** human_needed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Billing records have clinic, patient, and treatment or appointment source linkage. | VERIFIED | `BillingRecord` has `clinicId`, `patientId`, optional `appointmentId`, optional unique `treatmentId`, and relations in `prisma/schema.prisma:237-263`; DAL source validation filters by `access.clinicId` in `src/lib/billing/billing.ts:509-649`. |
| 2 | Billing records and line items store monetary values as Prisma Decimal fields. | VERIFIED | Billing money fields use `@db.Decimal(12, 2)` and line quantity uses `@db.Decimal(10, 2)` in `prisma/schema.prisma:246-278`; calculation helper uses `Prisma.Decimal` in `src/lib/billing/calculations.ts:37-99`. |
| 3 | Synthetic demo billing records can be seeded without real patient data. | VERIFIED | `prisma/seed.ts` creates `DEMO-2026-0001` and `DEMO-2026-0002` with synthetic notes/descriptions and `new Prisma.Decimal(...)` values. |
| 4 | Authorized billing staff can create draft billing records from completed treatments or eligible appointments. | VERIFIED | `createBillingRecord` requires `billing.write`, validates same-clinic active patient plus completed unbilled treatment or eligible appointment, then creates a `DRAFT` record in `src/lib/billing/billing.ts:1126-1167`. |
| 5 | Draft billing records can be edited while issued records use payment-state updates only. | VERIFIED | Draft edit enforced by `canEditBillingRecord` before edit data/mutations in `src/lib/billing/billing.ts:1095-1123` and `1170-1200`; payment updates require issued/partially paid status in `src/lib/billing/billing.ts:1309-1368`. |
| 6 | Billing mutations re-check `billing.write` and emit redacted audit events. | VERIFIED | Create/update/issue/payment/void mutation functions each call `requireCapability("billing.write")`; Server Actions write audit metadata limited to `changedFields`, `previousStatus`, and `newStatus` in `src/app/billing/actions.ts:166-183`. |
| 7 | Billing readers can list and open billing records for the current clinic only. | VERIFIED | List and detail both require `billing.read` and query with `clinicId: access.clinicId` in `src/lib/billing/billing.ts:682-789`. |
| 8 | Non-billing roles do not see billing routes, patient financial panels, dashboard billing counts, or disabled billing teasers. | VERIFIED | Role capabilities exclude billing for dentist/receptionist/assistant in `src/lib/auth/capabilities.ts:28-56`; patient/treatment/appointment integrations fail closed when billing reads are denied; dashboard billing count is conditional on `canReadBilling` in `src/lib/dashboard/dashboard-overview.ts:436-450`. |
| 9 | Treatment and appointment details expose create-billing paths only when source eligibility and `billing.write` allow it. | VERIFIED | Treatment create link requires `canWrite`, completed treatment, active patient, and no existing billing record in `src/lib/billing/billing.ts:892-902`; appointment create link requires billing write, active patient, eligible time/status, no completed treatment, and no existing appointment-only billing in `src/lib/billing/billing.ts:958-973`. |
| 10 | Static verification proves billing schema, Decimal math, RBAC, workflow linkage, audit redaction, and forbidden scope markers. | VERIFIED | `scripts/verify-billing-static.mjs` checks required schema, money, RBAC, source, audit, route, and forbidden-scope patterns in lines `40-190`; command passed. |
| 11 | Phase validation evidence records automated gates and manual UAT steps for calculation, permissions, and linkage checks. | VERIFIED | `07-VALIDATION.md` records the static command result and manual billing UAT instructions. |
| 12 | The phase has no actionable payment gateway, insurance, refund/reopen/write-off, patient portal, or AI billing behavior. | VERIFIED | Static verifier passed forbidden-scope checks; grep found only verifier rules and closed-state copy mentioning excluded workflows, not implementations. |

**Score:** 12/12 truths verified by static/code inspection; runtime/browser checks remain human-needed.

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `prisma/schema.prisma` | Billing enum, records, line items, tenant relations | VERIFIED | Exists, substantive, schema validated. |
| `src/lib/billing/calculations.ts` | Decimal total calculations | VERIFIED | Uses `Prisma.Decimal`, two-decimal normalization, non-negative and overpayment guards. |
| `src/lib/billing/lifecycle.ts` | Billing lifecycle helpers | VERIFIED | Provides terminal, edit, payment update, and payment-derived status helpers. |
| `src/lib/validations/billing.ts` | Strict Zod billing contracts | VERIFIED | Strict schemas for list/create/update/issue/payment/void. |
| `src/lib/billing/billing.ts` | Server-only billing DAL | VERIFIED | Real Prisma queries/mutations, same-clinic validation, DTO mapping, RBAC. |
| `src/app/billing/actions.ts` | Audited Server Actions | VERIFIED | Delegates to DAL and writes redacted audit logs. |
| `src/app/billing/_components/billing-form.tsx` | Create/edit form | VERIFIED | Client form is wired to Server Actions; client totals are preview-only. |
| `src/app/billing/new/page.tsx` | Create route | VERIFIED | Loads `getBillingFormOptions` and posts through `createBillingRecordAction`. |
| `src/app/billing/[id]/edit/page.tsx` | Draft edit route | VERIFIED | Loads draft-only form data and posts through `updateBillingRecordAction`. |
| `src/app/billing/[id]/payment/page.tsx` | Payment update route | VERIFIED | Posts aggregate payment updates, hides form for PAID/VOID. |
| `src/app/billing/page.tsx` | Restricted billing list | VERIFIED | Calls `listBillingRecords`; unauthorized state leaks no counts. |
| `src/app/billing/[id]/page.tsx` | Restricted billing detail | VERIFIED | Calls `getBillingRecordDetail`; lifecycle actions match status. |
| `src/app/patients/[id]/page.tsx` | Patient billing panels | VERIFIED | Calls `getPatientBillingHistory(...).catch(() => null)` and renders only when data is returned. |
| `src/app/treatments/[id]/page.tsx` | Treatment billing context | VERIFIED | Calls `getTreatmentBillingContext(...).catch(() => null)` and hides absent/unauthorized context. |
| `src/app/appointments/[id]/page.tsx` | Appointment billing context | VERIFIED | Calls `getAppointmentBillingContext(...).catch(() => null)` and hides absent/unauthorized context. |
| `src/lib/dashboard/dashboard-overview.ts` | Billing dashboard actions/counts | VERIFIED | Billing quick actions and open billing counts are capability-gated. |
| `scripts/verify-billing-static.mjs` | Static billing verifier | VERIFIED | Passed in requested command. |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `prisma/schema.prisma` | `BillingLineItem` | `BillingRecord.lineItems` relation | WIRED | `lineItems BillingLineItem[]` exists at `prisma/schema.prisma:261`. |
| `src/lib/billing/calculations.ts` | `@prisma/client` | `Prisma.Decimal` arithmetic | WIRED | Imports `Prisma`; constructs `new Prisma.Decimal` and uses Decimal methods. |
| `src/app/billing/actions.ts` | `src/lib/billing/billing.ts` | Server Actions delegate mutation work | WIRED | Imports and calls create/update/issue/payment/void DAL functions. |
| `src/app/billing/actions.ts` | `src/lib/audit/audit-log.ts` | Redacted audit writes | WIRED | `writeAuditLog` called with minimal metadata only. |
| `src/lib/billing/billing.ts` | `src/lib/auth/require-capability.ts` | Billing read/write checks | WIRED | `requireCapability("billing.read")` and `requireCapability("billing.write")` used throughout. |
| `src/app/billing/page.tsx` | `src/lib/billing/billing.ts` | `listBillingRecords` | WIRED | Page calls DAL and renders unauthorized fallback on failure. |
| `src/app/patients/[id]/page.tsx` | `src/lib/billing/billing.ts` | `getPatientBillingHistory` fail-closed integration | WIRED | Billing panel renders only if the read returns data. |
| `src/lib/dashboard/dashboard-overview.ts` | `src/lib/auth/capabilities.ts` | `billing.read`/`billing.write` gates | WIRED | Readiness, summaries, and quick actions are capability-gated. |
| `scripts/verify-billing-static.mjs` | billing implementation files | Contract checks | WIRED | Script reads implementation files and failed-on-forbidden patterns; command passed. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `src/app/billing/page.tsx` | `data.billingRecords` | `listBillingRecords` -> `prisma.billingRecord.findMany` with clinic filter | Yes | FLOWING |
| `src/app/billing/[id]/page.tsx` | `record` | `getBillingRecordDetail` -> `prisma.billingRecord.findFirst` with clinic filter and line items | Yes | FLOWING |
| `src/app/billing/new/page.tsx` | `options` | `getBillingFormOptions` -> active patients, completed unbilled treatments, eligible appointments | Yes | FLOWING |
| `src/app/billing/[id]/edit/page.tsx` | `billingRecord` | `getBillingRecordFormData` -> draft-only same-clinic record and line items | Yes | FLOWING |
| `src/app/billing/[id]/payment/page.tsx` | `billingRecord` | `getBillingRecordDetail` -> same-clinic record; payment Server Action -> `updateBillingPayment` | Yes | FLOWING |
| Patient/treatment/appointment pages | billing context/history | Billing context helpers -> Prisma billing/treatment/appointment queries with clinic filters | Yes | FLOWING |
| `src/lib/dashboard/dashboard-overview.ts` | `openBillingCount` | `prisma.billingRecord.count` only when `billing.read` is present | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Billing schema, lint, typecheck, billing static contract | `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-billing-static.mjs"` | Prisma schema valid; ESLint passed; TypeScript passed; billing static verification passed. | PASS |
| Appointment regression static verifier | `node scripts/verify-appointments-static.mjs` | Phase 5 appointment static verification passed. | PASS |
| Treatment regression static verifier | `node scripts/verify-treatments-static.mjs` | Phase 6 treatment static verification passed. | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| BILL-01 | 07-01, 07-02, 07-03, 07-04 | Authorized billing staff can create billing records linked to clinic, patient, and appointment or treatment context. | SATISFIED | Schema linkage, same-clinic validators, create mutation, and linked UI context verified. |
| BILL-02 | 07-01, 07-02, 07-04 | Billing records track line items, totals, adjustments, payment state, and balance due with decimal accuracy. | SATISFIED | Decimal schema fields, Decimal calculation helper, payment status lifecycle, payment update mutation, and static verifier all pass. |
| BILL-03 | 07-02, 07-03, 07-04 | Billing visibility and editing are more restricted than general patient viewing where appropriate. | SATISFIED | Capability mapping gives billing access only to owner/all and billing admin; DAL/page/dashboard integrations require billing capabilities. |

No Phase 7 requirement IDs from `.planning/REQUIREMENTS.md` are orphaned; `BILL-01`, `BILL-02`, and `BILL-03` all appear in plan frontmatter and are covered above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| None | - | - | - | No blocker or warning anti-patterns found. Reviewed benign matches: CSS `placeholder:` classes, expected `return null` helpers for no success notice/current option, empty arrays used as accumulators, and verifier `console.log`. |

### Human Verification Required

### 1. Role-Switched Billing Visibility UAT

**Test:** Sign in as owner, billing admin, dentist, receptionist, and dental assistant. Check `/billing`, patient detail billing panels, treatment/appointment billing context, dashboard billing counts, and quick actions.
**Expected:** Owner and billing admin can see billing surfaces according to read/write permissions; non-billing roles see no financial panels, counts, route links, or disabled teasers.
**Why human:** Requires browser sessions under multiple roles.

### 2. Billing Workflow Runtime UAT

**Test:** With seeded PostgreSQL data, create a draft billing record from a completed treatment, issue it, update payment to partial and then paid, and try duplicate treatment billing.
**Expected:** Totals and balances match server Decimal math; status transitions to `PARTIALLY_PAID` and `PAID`; duplicate treatment billing is blocked or routed to the existing record.
**Why human:** Requires runtime form submission and database persistence.

### 3. Persisted Audit Redaction Inspection

**Test:** After create/update/issue/payment/void actions, inspect persisted `AuditLog` rows.
**Expected:** Metadata contains only changed field names and status tokens, with no patient names, line-item descriptions, notes, prices, totals, amounts paid, balances, or before/after snapshots.
**Why human:** Static inspection verifies code shape; persisted row content should be checked after actual mutations.

### Gaps Summary

No automated blocker gaps found. The phase goal is implemented in the codebase and static verification passed. Final sign-off needs browser and DB-backed UAT for role visibility, workflow persistence, and persisted audit redaction.

---

_Verified: 2026-04-27T09:01:28Z_
_Verifier: Claude (gsd-verifier)_
