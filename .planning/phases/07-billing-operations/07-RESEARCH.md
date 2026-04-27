# Phase 7: Billing Operations - Research

**Researched:** 2026-04-27
**Domain:** Next.js App Router, Prisma 7, PostgreSQL billing records, RBAC, audit-safe healthcare SaaS workflows
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

## Implementation Decisions

### Billing Source Linkage
- **D-01:** A new billing record must be tied to an active same-clinic patient plus either a same-clinic treatment or same-clinic appointment. Do not allow loose patient-only billing records in Phase 7.
- **D-02:** Prefer treatment-linked billing as the primary workflow because treatments represent concrete billable clinical work. Appointment-linked billing is allowed as optional context when no treatment link exists yet.
- **D-03:** Enforce one billing record per treatment in MVP to avoid duplicate billing for the same treatment. Use line items inside that record for multiple charges.
- **D-04:** Appointment linkage is optional context. If a treatment is linked to an appointment, the billing record may preserve both links when they belong to the same clinic and patient.
- **D-05:** Billing should be created only from completed treatments and past or completed appointments. Avoid billing planned future work or in-progress work in Phase 7.
- **D-06:** Archived patients cannot receive new billing records. Existing billing records for archived patients remain readable to authorized billing roles for traceability.

### Invoice And Payment Lifecycle
- **D-07:** Use a small MVP billing status enum: `DRAFT`, `ISSUED`, `PARTIALLY_PAID`, `PAID`, and `VOID`.
- **D-08:** New billing records start as `DRAFT`.
- **D-09:** `DRAFT` records can edit source links, line items, record-level discount, tax, and bounded operational billing notes.
- **D-10:** `ISSUED` records can accept aggregate payment updates and limited administrative changes, but line-item edits should remain more restricted than draft edits.
- **D-11:** `PARTIALLY_PAID` records can accept additional aggregate payment updates until balance reaches zero.
- **D-12:** `PAID` and `VOID` are terminal in Phase 7. Do not add paid-record editing, reopen, refund, write-off, or correction workflows yet.
- **D-13:** Do not destructively delete billing records. Use `VOID` for records that should no longer count operationally while preserving auditability.
- **D-14:** Track aggregate `amountPaid` and `paidAt` only in Phase 7. Do not add payment transaction rows, gateway metadata, refunds, or tender details.

### Line Items And Calculations
- **D-15:** Every billing record requires at least one line item.
- **D-16:** Use Prisma `Decimal` fields for all financial values. Do not use JavaScript floating-point arithmetic as the source of truth for stored money values.
- **D-17:** Each line item stores `description`, `quantity`, `unitPrice`, `lineTotal`, and `sortOrder`. Compute `lineTotal` server-side from quantity and unit price.
- **D-18:** Store and compute record totals server-side: `subtotalAmount`, `discountAmount`, `taxAmount`, `totalAmount`, `amountPaid`, and `balanceDue`.
- **D-19:** Keep discount and tax as record-level Decimal amounts in MVP. Do not add per-line tax, per-line discount, tax-rate tables, or jurisdictional tax logic in Phase 7.
- **D-20:** Prevent `amountPaid` from exceeding `totalAmount`; when `amountPaid` is zero, balance equals total; when partial, status may become `PARTIALLY_PAID`; when balance is zero, status may become `PAID`.
- **D-21:** Use one MVP currency, `USD`, unless existing clinic settings explicitly provide a safer default. Multi-currency behavior is out of scope.
- **D-22:** Billing numbers should be unique per clinic and should use the existing clinic billing preferences, especially invoice prefix, where practical.

### Billing Surfaces And Permissions
- **D-23:** Add `/billing` as a compact operational billing list, not a card grid or broad accounting dashboard. The list should show billing number, patient, source context, status, total, amount paid, balance due, issued date, and updated date.
- **D-24:** Add dedicated billing creation, detail, and edit/payment-update pages so each billing record has a stable audit-friendly surface.
- **D-25:** Patient detail should replace the Phase 4 billing readiness panel with real active/recent billing context only when the current role has `billing.read`. Roles without billing access should not see financial billing details or disabled billing teasers.
- **D-26:** Treatment detail should show linked billing context and a create-billing path when the user has `billing.write`, the treatment is completed, and no MVP billing record already exists for that treatment.
- **D-27:** Appointment detail may show linked billing context and a create-billing path when the user has `billing.write` and the appointment is past or completed, especially when no treatment link exists.
- **D-28:** Dashboard billing readiness should become available only for roles with `billing.read` or `billing.write`; do not expose financial counts to roles without billing access.
- **D-29:** Preserve the existing capability posture: clinic owners and billing admins can read/write billing; billing admins can read patient context through `patients.read`; dentists, receptionists, and dental assistants do not receive billing visibility by default.
- **D-30:** Billing actions must emit audit events for created, updated, issued, payment-updated, paid, and voided actions.
- **D-31:** Billing audit metadata must stay minimal and redacted: changed field names, previous/new status tokens, and safe correlation identifiers only. Do not store patient names, line-item descriptions, prices, totals, notes, payment amounts, or full before/after snapshots in audit metadata.

### Claude's Discretion

### the agent's Discretion
- Exact Prisma relation names and index names, as long as every billing-owned record has `clinicId`, same-clinic validation, Decimal money fields, and a clinic-unique billing number.
- Exact status transition helper names and validation module layout, as long as the selected lifecycle semantics remain intact.
- Exact route/component breakdown, as long as billing uses dedicated list/create/detail/edit surfaces and remains compact, light, operational, responsive, and consistent with Patients, Appointments, and Treatments.
- Exact bounded lengths for line-item descriptions and billing notes, as long as free text stays operational and is never copied into audit metadata.
- Exact due-date implementation, as long as issued billing records respect clinic billing preferences where practical and do not introduce payment-processing behavior.

### Deferred Ideas (OUT OF SCOPE)

## Deferred Ideas

- Card processing, payment gateway integration, tender details, and gateway metadata - out of MVP scope.
- Insurance claims, clearinghouse workflows, claim statuses, CDT mapping, denial workflows, and claim-ready submission flows - future revenue/integrations work.
- Refunds, write-offs, payment transaction ledger, adjustment history rows, and correction/reopen workflows - future financial hardening after MVP billing is stable.
- Patient-facing invoices, portals, online payment links, email/SMS invoice sending, and production communication automation - future patient/self-service or communications phases.
- Multi-currency support, jurisdictional tax tables, per-line tax rules, and accounting exports - future operational expansion.
- Billing audit log browsing and filtering UI - Phase 9.
- AI-generated billing summaries, collection drafts, or financial suggestions - Phase 8 only if policy-compliant and human-reviewed.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| BILL-01 | Authorized billing staff can create billing records linked to clinic, patient, and appointment or treatment context | Use `billing.write`, DAL same-clinic validators, active-patient checks, completed-treatment eligibility, eligible appointment checks, and required source linkage. |
| BILL-02 | Billing records track line items, totals, adjustments, payment state, and balance due with decimal accuracy | Use Prisma `Decimal @db.Decimal(12, 2)`, `Prisma.Decimal` arithmetic, server-side total recomputation, and status lifecycle helpers. |
| BILL-03 | Billing visibility and editing are more restricted than general patient viewing where appropriate | Use existing `billing.read`/`billing.write` capabilities; hide patient/treatment/appointment/dashboard billing surfaces for roles without billing access; re-authorize in DAL/actions. |
</phase_requirements>

## Summary

Phase 7 should be implemented as an invoice-like, clinic-scoped billing module built on the repo's existing Server Component + server-only DAL pattern. The schema should add `BillingStatus`, `BillingRecord`, and `BillingLineItem`, with explicit `clinicId` on both records and line items, clinic-unique `billingNumber`, optional treatment/appointment relations, and a unique treatment link for the MVP one-billing-record-per-treatment rule.

The planner should keep money logic centralized in `src/lib/billing/`: parse form strings to `Prisma.Decimal`, compute every line total and aggregate total server-side, reject negative values and overpayments, and return DTO strings for rendering. All reads and mutations must require `billing.read` or `billing.write`; patient/treatment/appointment integration surfaces must not show financial teasers to roles without billing access.

**Primary recommendation:** Build a small server-only billing domain with Prisma Decimal schema, strict same-clinic source validators, lifecycle helpers, redacted audit events, and compact route surfaces matching `07-UI-SPEC.md`.

## Project Constraints (from CLAUDE.md / AGENTS.md)

- `CLAUDE.md` exists and delegates to `AGENTS.md`; enforce AGENTS directives.
- Docs are a hard gate: keep `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, and `docs/AI_POLICY.md` aligned before feature code.
- Required module order places Billing Operations after Treatments and before AI Assistant/Audit Log UI.
- Use Next.js App Router, TypeScript strict mode, Tailwind CSS, shadcn/ui patterns, PostgreSQL, Prisma, and OpenAI only in later AI phases.
- Read version-matched Next.js docs in `node_modules/next/dist/docs/` before framework-level decisions.
- Prefer Server Components; use Client Components only for interactivity/browser APIs.
- Every clinic-owned record must include `clinicId`, and tenant boundaries must be explicit in schema, queries, services, and UI flows.
- Billing records and line items are clinic-owned records and must include `clinicId`.
- RBAC and least privilege are required across routes, Server Actions, APIs, and data access.
- Audit logging is required for billing actions, but audit metadata must avoid unnecessary patient-sensitive and financial content.
- Use demo/mock data only; no real patient data in development, seeds, screenshots, tests, prompts, or logs.
- AI is out of scope for Phase 7; do not send billing data to AI systems.
- UI must be a premium, light, dense-but-readable healthcare SaaS interface using existing local shadcn-compatible patterns.
- After code changes, run lint and typecheck where available.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.2.4, published 2026-04-15 | App Router pages, Server Components, Server Actions, revalidation | Existing framework; local docs recommend Server Components for DB reads and DAL/security checks near data. |
| React | 19.2.4 | Server/client component runtime | Existing Next.js dependency. |
| TypeScript | 5.9.3 via Prisma CLI / `^5` in package | Strict typing | Existing strict TS config; required by AGENTS. |
| Prisma ORM / CLI | 7.8.0, published 2026-04-22 | PostgreSQL schema, generated client, migrations, Decimal type | Existing ORM; official docs map PostgreSQL `numeric/decimal` to Prisma `Decimal`. |
| `@prisma/client` | 7.8.0, published 2026-04-22 | Type-safe database access and `Prisma.Decimal` | Existing client; official docs state Decimal fields use Decimal.js and support arithmetic via `Prisma.Decimal`. |
| `@prisma/adapter-pg` | 7.8.0, published 2026-04-22 | Prisma 7 PostgreSQL driver adapter | Existing Prisma client setup uses `PrismaPg`. |
| `pg` | 8.20.0 | PostgreSQL driver | Required by current `PrismaPg` adapter setup. |
| Zod | 4.3.6, published 2026-01-22 | Form/action boundary validation | Existing validation pattern uses `z.strictObject`, preprocessors, and coerced numbers. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `server-only` | 0.0.1 | Prevent accidental client import of DAL/security modules | Import at top of `src/lib/billing/*`, billing validations if server-only, and action/DAL files. |
| Tailwind CSS | 4.x | UI styling | Continue existing hand-built shadcn-compatible class patterns from Patients/Appointments/Treatments. |
| ESLint / `eslint-config-next` | ESLint 9.x / Next config 16.2.4 | Static validation | Phase gate for lint. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Prisma `Decimal` | Integer cents | Integer cents is robust, but locked decision D-16 and docs require Prisma Decimal fields; switching would contradict context. |
| Existing DAL + Server Actions | Route Handlers/API endpoints | Extra API surface is unnecessary; Next docs and repo patterns favor server-only DAL with thin Server Actions. |
| Aggregate `amountPaid` only | Payment transaction ledger | Ledger is more accurate long term, but D-14 defers transaction rows, tender details, refunds, and gateway metadata. |
| Local Tailwind patterns | Installing shadcn/icon libraries | UI spec says components.json is absent and no icon dependency should be added in Phase 7. |

**Installation:** No new runtime dependency is required.

```bash
npm install
```

**Version verification:** Verified with `npm view` on 2026-04-27:

| Package | Version | Publish Date |
|---------|---------|--------------|
| prisma | 7.8.0 | 2026-04-22T14:16:58.268Z |
| @prisma/client | 7.8.0 | 2026-04-22T14:16:21.011Z |
| @prisma/adapter-pg | 7.8.0 | 2026-04-22T14:07:28.866Z |
| next | 16.2.4 | 2026-04-15T22:33:47.905Z |
| zod | 4.3.6 | 2026-01-22T19:14:35.382Z |

## Architecture Patterns

### Recommended Project Structure

```text
prisma/
  schema.prisma              # BillingStatus, BillingRecord, BillingLineItem
  seed.ts                    # Synthetic billing records after treatments/appointments
src/lib/billing/
  billing.ts                 # server-only DAL: list/detail/form/mutations
  calculations.ts            # Prisma.Decimal parsing and total calculation
  lifecycle.ts               # status transition and terminal-state helpers
src/lib/validations/
  billing.ts                 # Zod schemas for filters, create/edit/payment/status
src/app/billing/
  page.tsx                   # restricted compact list
  new/page.tsx               # create workflow
  [id]/page.tsx              # detail and actions
  [id]/edit/page.tsx         # draft edit workflow
  [id]/payment/page.tsx      # aggregate payment update
  actions.ts                 # thin Server Actions, audit, revalidate, redirect
  _components/               # billing form/action state components
```

### Pattern 1: Prisma Schema Shape

**What:** Add a compact invoice-like schema with explicit tenant scoping and source relations.
**When to use:** Plan 07-01.
**Example:**

```prisma
enum BillingStatus {
  DRAFT
  ISSUED
  PARTIALLY_PAID
  PAID
  VOID
}

model BillingRecord {
  id              String            @id @default(cuid())
  clinicId        String
  patientId       String
  appointmentId   String?
  treatmentId     String?           @unique
  billingNumber   String
  status          BillingStatus     @default(DRAFT)
  currency        String            @default("USD")
  subtotalAmount  Decimal           @db.Decimal(12, 2)
  discountAmount  Decimal           @db.Decimal(12, 2)
  taxAmount       Decimal           @db.Decimal(12, 2)
  totalAmount     Decimal           @db.Decimal(12, 2)
  amountPaid      Decimal           @db.Decimal(12, 2)
  balanceDue      Decimal           @db.Decimal(12, 2)
  note            String?
  issuedAt        DateTime?
  paidAt          DateTime?
  createdAt       DateTime          @default(now())
  updatedAt       DateTime          @updatedAt
  clinic          Clinic            @relation(fields: [clinicId], references: [id], onDelete: Restrict)
  patient         Patient           @relation(fields: [patientId], references: [id], onDelete: Restrict)
  appointment     Appointment?      @relation(fields: [appointmentId], references: [id], onDelete: SetNull)
  treatment       Treatment?        @relation(fields: [treatmentId], references: [id], onDelete: Restrict)
  lineItems       BillingLineItem[]

  @@unique([clinicId, billingNumber])
  @@index([clinicId])
  @@index([clinicId, status, updatedAt])
  @@index([clinicId, patientId, updatedAt])
  @@index([clinicId, appointmentId])
  @@index([clinicId, treatmentId])
}

model BillingLineItem {
  id              String        @id @default(cuid())
  clinicId        String
  billingRecordId String
  description     String
  quantity        Decimal       @db.Decimal(10, 2)
  unitPrice       Decimal       @db.Decimal(12, 2)
  lineTotal       Decimal       @db.Decimal(12, 2)
  sortOrder       Int
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt
  clinic          Clinic        @relation(fields: [clinicId], references: [id], onDelete: Restrict)
  billingRecord   BillingRecord @relation(fields: [billingRecordId], references: [id], onDelete: Cascade)

  @@index([clinicId])
  @@index([clinicId, billingRecordId, sortOrder])
}
```

**Notes:** Prisma cannot express "treatmentId OR appointmentId is required" as a normal schema constraint. Enforce source presence and same-clinic/patient consistency in DAL validation. For PostgreSQL, a later hand-written check constraint could be added, but the repo currently relies on Prisma schema + DAL validation.

### Pattern 2: Server-Only DAL With Capability Checks

**What:** Billing reads/mutations live behind `requireCapability` and return minimal DTOs.
**When to use:** Every billing query and mutation.
**Example:**

```ts
import "server-only";

import { Prisma } from "@prisma/client";
import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";

export async function getBillingRecordDetail(billingRecordId: string) {
  const access = await requireCapability("billing.read");

  const record = await prisma.billingRecord.findFirst({
    where: { id: billingRecordId, clinicId: access.clinicId },
    select: billingDetailSelect,
  });

  if (!record) {
    throw new Error("Unable to access the requested billing record.");
  }

  return toBillingDetailDto(record, access);
}
```

**Source:** Local Next docs recommend a DAL for new projects that performs authorization and returns safe DTOs; repo already follows this in patient/treatment DAL files.

### Pattern 3: Server-Side Decimal Calculation

**What:** Convert input strings into `Prisma.Decimal`, compute all totals with Decimal methods, and store computed values only.
**When to use:** Create, draft edit, payment update, seed data.
**Example:**

```ts
import { Prisma } from "@prisma/client";

const ZERO = new Prisma.Decimal("0.00");

export function calculateBillingTotals(input: {
  lineItems: Array<{ quantity: string; unitPrice: string }>;
  discountAmount: string;
  taxAmount: string;
  amountPaid?: string;
}) {
  const lineItems = input.lineItems.map((item, index) => {
    const quantity = new Prisma.Decimal(item.quantity);
    const unitPrice = new Prisma.Decimal(item.unitPrice);
    const lineTotal = quantity.mul(unitPrice).toDecimalPlaces(2);
    return { ...item, quantity, unitPrice, lineTotal, sortOrder: index };
  });

  const subtotalAmount = lineItems.reduce(
    (total, item) => total.plus(item.lineTotal),
    ZERO,
  );
  const discountAmount = new Prisma.Decimal(input.discountAmount || "0").toDecimalPlaces(2);
  const taxAmount = new Prisma.Decimal(input.taxAmount || "0").toDecimalPlaces(2);
  const totalAmount = subtotalAmount.minus(discountAmount).plus(taxAmount);
  const amountPaid = new Prisma.Decimal(input.amountPaid || "0").toDecimalPlaces(2);
  const balanceDue = totalAmount.minus(amountPaid);

  if (totalAmount.lessThan(0) || amountPaid.greaterThan(totalAmount)) {
    throw new Error("Amount paid cannot exceed total amount.");
  }

  return { lineItems, subtotalAmount, discountAmount, taxAmount, totalAmount, amountPaid, balanceDue };
}
```

**Source:** Prisma official docs: `Decimal` fields are represented by Decimal.js and can use `Prisma.Decimal` arithmetic.

### Pattern 4: Atomic Create With Nested Line Items

**What:** Create the billing record and its line items in one transaction/nested write after validations pass.
**When to use:** Create and full draft replacement edits.
**Example:**

```ts
const billingRecord = await prisma.billingRecord.create({
  data: {
    clinicId: access.clinicId,
    patientId: source.patientId,
    treatmentId: source.treatmentId,
    appointmentId: source.appointmentId,
    billingNumber,
    status: "DRAFT",
    currency: "USD",
    subtotalAmount: totals.subtotalAmount,
    discountAmount: totals.discountAmount,
    taxAmount: totals.taxAmount,
    totalAmount: totals.totalAmount,
    amountPaid: totals.amountPaid,
    balanceDue: totals.balanceDue,
    note: parsed.note ?? null,
    lineItems: {
      create: totals.lineItems.map((item) => ({
        clinicId: access.clinicId,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
        sortOrder: item.sortOrder,
      })),
    },
  },
  select: billingMutationSelect,
});
```

**Source:** Prisma official relation-query docs state nested writes provide transactional guarantees for related records.

### Pattern 5: Thin Server Actions With Audit

**What:** Validate form data, call DAL mutation, write minimal audit event, revalidate linked routes, redirect with safe status token.
**When to use:** `src/app/billing/actions.ts`.
**Example:**

```ts
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { createBillingRecord } from "@/lib/billing/billing";

export async function createBillingRecordAction(_state: BillingFormState, payload: FormData) {
  const parsed = createBillingRecordInputSchema.safeParse(readBillingPayload(payload));
  if (!parsed.success) return toBillingFormErrorState(parsed.error.issues);

  const result = await createBillingRecord(parsed.data);

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "billingRecord",
    entityId: result.billingRecordId,
    action: "billing.created",
    summary: "Created billing record.",
    metadata: { changedFields: result.changedFields },
  });

  revalidatePath("/billing");
  revalidatePath(`/billing/${result.billingRecordId}`);
  revalidatePath(`/patients/${result.patientId}`);
  if (result.treatmentId) revalidatePath(`/treatments/${result.treatmentId}`);
  if (result.appointmentId) revalidatePath(`/appointments/${result.appointmentId}`);
  revalidatePath("/");
  redirect(`/billing/${result.billingRecordId}?status=created`);
}
```

**Source:** Existing `src/app/treatments/actions.ts` establishes this pattern; Next local docs say Server Actions must re-verify authorization and return only necessary values.

### Anti-Patterns to Avoid

- **Float math for money:** JavaScript numbers are not acceptable as stored-money source of truth; use `Prisma.Decimal`.
- **Client-authoritative totals:** Client previews are allowed, but stored totals must be recomputed server-side.
- **Patient-only billing:** D-01 forbids loose patient-only records in Phase 7.
- **UI-only RBAC:** Hide billing UI where appropriate, but all DAL functions and Server Actions must still check `billing.read` or `billing.write`.
- **Audit snapshots:** Do not store patient names, line-item descriptions, totals, payment amounts, notes, or full before/after records in audit metadata.
- **Payment-processing language:** Avoid "process payment", card/tender/gateway/refund/write-off/claim UI and data fields.
- **Adding UI dependencies:** UI spec forbids adding icon libraries or shadcn registry blocks in Phase 7.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Decimal money arithmetic | Custom string/number math helpers | `Prisma.Decimal` / Decimal.js methods | Handles exact decimal arithmetic and matches Prisma `Decimal` client type. |
| Related billing + line item atomicity | Manual multi-step writes without rollback | Prisma nested writes or `$transaction` | Official Prisma docs guarantee rollback for nested writes and transactions. |
| Authorization | Inline role checks scattered in pages | Existing `requireCapability("billing.read/write")` | Centralized DAL capability checks reduce IDOR risk. |
| Audit metadata filtering | Per-action ad hoc JSON metadata | Existing `writeAuditLog` sanitizer, extended only if needed with safe token keys | Keeps metadata whitelisted and redacted. |
| Status lifecycle | Free-form status updates | `src/lib/billing/lifecycle.ts` helpers | Prevents reopening terminal `PAID`/`VOID` states and inconsistent payment transitions. |
| Billing number generation | Global invoice numbers or random-only labels | Clinic-scoped sequence/prefix lookup with `@@unique([clinicId, billingNumber])` | Billing numbers are clinic-local and must not collide inside a tenant. |

**Key insight:** Billing looks simple, but money accuracy, tenant boundaries, duplicate billing, audit redaction, and lifecycle rules are cross-cutting. Centralized server-only helpers are safer than spreading the logic across forms.

## Common Pitfalls

### Pitfall 1: Decimal Serialization Surprises
**What goes wrong:** Prisma Decimal values are returned as Decimal objects, then rendered or serialized inconsistently.
**Why it happens:** Prisma Client maps Decimal columns to Decimal.js objects.
**How to avoid:** Convert Decimal values to display strings in DTO mappers (`toFixed(2)` or `toString()` normalized), and keep Decimal objects inside DAL/calculation code.
**Warning signs:** React props include raw Decimal instances, money columns display inconsistent scale, or TypeScript complains about non-serializable values.

### Pitfall 2: Duplicate Billing For A Treatment
**What goes wrong:** Two users create billing for the same completed treatment.
**Why it happens:** UI hides the create link but the database allows race conditions.
**How to avoid:** Add a unique constraint on `treatmentId` for Phase 7 and catch Prisma unique failures with a safe form error/link to existing record.
**Warning signs:** Planner relies only on a pre-create `findFirst` check.

### Pitfall 3: Same-Clinic Drift Across Source Links
**What goes wrong:** A billing record links a patient from one clinic to a treatment/appointment from another.
**Why it happens:** Foreign keys alone do not encode the clinic/patient consistency rule.
**How to avoid:** DAL validators must load patient/source by `{ id, clinicId, patientId }`; creation must use validated IDs only; updateMany must include `clinicId`.
**Warning signs:** Mutation accepts raw `patientId`, `treatmentId`, and `appointmentId` directly into Prisma data.

### Pitfall 4: Billing Leakage In Patient Or Dashboard Screens
**What goes wrong:** Non-billing roles see counts, totals, balances, or disabled billing teasers.
**Why it happens:** Patient detail and dashboard already have placeholder readiness surfaces.
**How to avoid:** Fetch billing panels only after `hasCapability(role, "billing.read")`; otherwise omit the entire section.
**Warning signs:** Dentists/receptionists see "Billing" headings, financial counts, or disabled create buttons.

### Pitfall 5: Audit Metadata Over-Collection
**What goes wrong:** Audit log metadata stores prices, patient names, line descriptions, note bodies, or payment amounts.
**Why it happens:** Billing feels financial, so implementers may try to snapshot changes.
**How to avoid:** Use summaries like "Updated payment state." and metadata limited to changed field names, previous/new status tokens, correlation/request/workflow IDs.
**Warning signs:** `metadata` includes `totalAmount`, `amountPaid`, `lineItems`, `patientName`, `note`, or serialized records.

### Pitfall 6: Treating Issued/Paid As Editable Drafts
**What goes wrong:** Issued or paid records can be line-item edited, changing financial history.
**Why it happens:** Edit forms are reused without lifecycle gates.
**How to avoid:** `DRAFT` gets full edit. `ISSUED` may get limited admin edit/payment update. `PARTIALLY_PAID` only payment update. `PAID` and `VOID` are terminal.
**Warning signs:** `/billing/[id]/edit` renders line items for `PARTIALLY_PAID`, `PAID`, or `VOID`.

## Code Examples

Verified patterns from official/local sources:

### Source Eligibility Validator

```ts
export async function validateBillingTreatmentSource({
  access,
  treatmentId,
}: {
  access: BillingAccess;
  treatmentId: string;
}) {
  const treatment = await prisma.treatment.findFirst({
    where: {
      id: treatmentId,
      clinicId: access.clinicId,
      status: "COMPLETED",
      patient: { status: "ACTIVE" },
      billingRecord: null,
    },
    select: {
      id: true,
      patientId: true,
      appointmentId: true,
    },
  });

  if (!treatment) {
    throw new Error("Select a completed, unbilled treatment for an active patient in this clinic.");
  }

  return treatment;
}
```

### Payment Status Helper

```ts
import { BillingStatus, Prisma } from "@prisma/client";

export function getPaymentStatus(input: {
  currentStatus: BillingStatus;
  totalAmount: Prisma.Decimal;
  amountPaid: Prisma.Decimal;
}) {
  if (input.currentStatus === BillingStatus.VOID) return BillingStatus.VOID;
  if (input.currentStatus === BillingStatus.PAID) return BillingStatus.PAID;
  if (input.amountPaid.equals(0)) return BillingStatus.ISSUED;
  if (input.amountPaid.greaterThanOrEqualTo(input.totalAmount)) return BillingStatus.PAID;
  return BillingStatus.PARTIALLY_PAID;
}
```

### Redacted Billing Audit Metadata

```ts
await writeAuditLog({
  clinicId: result.clinicId,
  actorMembershipId: result.actorMembershipId,
  entityType: "billingRecord",
  entityId: result.billingRecordId,
  action: "billing.payment_updated",
  summary: result.newStatus === "PAID"
    ? "Marked billing record paid."
    : "Updated billing payment state.",
  metadata: {
    changedFields: ["amountPaid", "balanceDue", "paidAt", "status"],
    previousStatus: result.previousStatus,
    newStatus: result.newStatus,
  },
});
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Prisma datasource URL in `schema.prisma` | Prisma 7 uses `prisma.config.ts` for datasource URL | Prisma 7; confirmed in official PostgreSQL docs | Do not add `url = env("DATABASE_URL")` to schema. Current repo already uses `prisma.config.ts`. |
| Direct database queries inside pages | Server-only DAL with DTOs and authorization | Current Next App Router security guidance | Billing pages should call DAL functions, not import Prisma directly. |
| Treating Server Actions as private functions | Treat Server Actions as reachable POST endpoints | Current Next data-security/auth docs | Every billing action must validate input and re-authorize through DAL/action logic. |
| Floating-point money fields | Prisma `Decimal` / PostgreSQL `numeric(p,s)` | Current Prisma schema/client guidance | Use `@db.Decimal(12, 2)` and `Prisma.Decimal`, not `Float` or JS number arithmetic. |

**Deprecated/outdated:**
- Storing Prisma DB connection URL in `schema.prisma`: not the repo's Prisma 7 pattern; use `prisma.config.ts`.
- Client-only permission hiding: explicitly called insufficient by Next docs; DAL/action authorization remains mandatory.
- Billing transaction ledger/payment gateway modeling: intentionally deferred by user decisions.

## Open Questions

1. **Billing number sequence source**
   - What we know: D-22 says billing numbers should be unique per clinic and use invoice prefix where practical. Clinic settings currently store `billingPreferencesJson.invoicePrefix`.
   - What's unclear: There is no existing numeric sequence table or counter.
   - Recommendation: For MVP, generate `PREFIX-YYYY-NNNN` by counting existing clinic records for the year inside a transaction and rely on `@@unique([clinicId, billingNumber])`; on collision, retry once or surface a safe error. Avoid adding a generic counter service unless planning finds concurrent creation risk unacceptable.

2. **Due date field**
   - What we know: Context allows exact due-date implementation at Claude's discretion and mentions payment terms.
   - What's unclear: `docs/DATA_MODEL.md` core billing fields do not list `dueAt`/`dueDate`.
   - Recommendation: If UI needs due date, add `dueAt DateTime?` computed from `issuedAt + paymentTermDays`. If scope must stay smallest, omit due date from Phase 7 because UI spec does not require a due-date column.

3. **Line item quantity scale**
   - What we know: D-17 requires quantity and unitPrice; Prisma Decimal is required.
   - What's unclear: Dental services may usually use integer units, but fractional quantity can be useful for adjustments.
   - Recommendation: Use `quantity Decimal @db.Decimal(10, 2)` with validation `> 0` and up to two decimal places; money fields use `@db.Decimal(12, 2)`.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Next/Prisma/TypeScript commands | Yes | v22.20.0 | None needed |
| npm | package scripts and `npm view` | Yes | 11.13.0 | None needed |
| Prisma CLI | schema validation, generate, migrations | Yes | 7.8.0 | None needed |
| PostgreSQL server on localhost:5432 | migration/seed/runtime verification | No | Not listening | Use Docker/Postgres setup step or limit early validation to `prisma validate`, lint, and typecheck |
| Docker CLI | possible local Postgres fallback | Partial | 29.4.0 client detected | Start Docker Desktop / provide DB another way |
| `pg_isready` / `psql` | DB availability checks | No | - | Use `Test-NetConnection`, Prisma commands, or install PostgreSQL client tools |
| Vitest | automated unit tests | No | - | Wave 0 can add Vitest later; for Phase 7 planning use static validation unless test infra is added |
| Playwright | browser E2E | No | - | Manual browser UAT or later Playwright install |

**Missing dependencies with no fallback:**
- A running PostgreSQL database is required for `prisma migrate dev`, seed execution, and runtime billing workflow verification.

**Missing dependencies with fallback:**
- `pg_isready`/`psql`: use PowerShell `Test-NetConnection` plus Prisma CLI errors.
- Vitest/Playwright: project says they will be added later; use lint/typecheck/Prisma static checks and manual UAT unless Wave 0 intentionally adds test tooling.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | No automated test framework installed; Nyquist validation enabled |
| Config file | None for Vitest/Playwright; `eslint.config.mjs`, `tsconfig.json`, and `prisma.config.ts` exist |
| Quick run command | `npx prisma validate && npm run lint && npx tsc --noEmit` |
| Full suite command | `npx prisma validate && npm run lint && npx tsc --noEmit` plus DB-backed migration/seed/manual UAT when PostgreSQL is available |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| BILL-01 | Billing create requires `billing.write`, active same-clinic patient, and eligible treatment or appointment source | Static + future unit/integration | `npx tsc --noEmit` and future `vitest src/lib/billing` | No - Wave 0 |
| BILL-02 | Line totals, subtotal, discount, tax, amount paid, balance due, and status transitions use Decimal server-side | Future unit | future `vitest src/lib/billing/calculations.test.ts` | No - Wave 0 |
| BILL-03 | Billing list/detail/patient/treatment/appointment/dashboard surfaces hide or restrict financial data by `billing.read/write` | Static + manual UAT/future E2E | `npm run lint && npx tsc --noEmit`; future Playwright role checks | No - Wave 0 |

### Sampling Rate

- **Per task commit:** `npx prisma validate && npm run lint && npx tsc --noEmit`
- **Per wave merge:** Same static suite; add `npx prisma migrate dev` and seed smoke when PostgreSQL is running.
- **Phase gate:** Static suite green, Prisma schema valid, DB migration applied in an available Postgres environment, and manual UAT for billing-admin vs non-billing roles.

### Wave 0 Gaps

- [ ] `src/lib/billing/calculations.test.ts` - covers BILL-02 Decimal calculation and overpayment rejection if Vitest is introduced.
- [ ] `src/lib/billing/lifecycle.test.ts` - covers status transitions and terminal states if Vitest is introduced.
- [ ] `src/lib/billing/billing.test.ts` or integration tests - covers BILL-01 same-clinic/source eligibility if a test DB is introduced.
- [ ] Playwright role smoke tests - covers BILL-03 route/surface visibility after Playwright is introduced.
- [ ] Running PostgreSQL - required for migration, seed, and realistic workflow smoke.

## Sources

### Primary (HIGH confidence)

- Local `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching with ORM/database, request-scoped caching, parallel fetching.
- Local `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, DTOs, `server-only`, Server Action security, authorization and return-value filtering.
- Local `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - secure vs optimistic authorization, DAL, Server Action authorization.
- Prisma Decimal docs - https://docs.prisma.io/docs/orm/prisma-client/special-fields-and-types - `Prisma.Decimal` and Decimal.js arithmetic.
- Prisma schema reference - https://docs.prisma.io/docs/orm/reference/prisma-schema-reference - PostgreSQL Decimal mappings and `@db.Decimal(p,s)`.
- Prisma PostgreSQL connector docs - https://docs.prisma.io/docs/v6/orm/overview/databases/postgresql - Prisma 7 `prisma.config.ts`, `@prisma/adapter-pg`, PostgreSQL `numeric(p,s)` mapping.
- Prisma relation queries docs - https://www.prisma.io/docs/v6/orm/prisma-client/queries/relation-queries - nested reads/writes and transactional guarantees.
- Prisma transactions docs - https://www.prisma.io/docs/orm/prisma-client/queries/transactions - `$transaction`, nested writes, rollback behavior, isolation options.
- Local `07-CONTEXT.md`, `07-UI-SPEC.md`, `AGENTS.md`, docs set, schema, auth, audit, patients, appointments, treatments, and action files listed in the prompt.

### Secondary (MEDIUM confidence)

- npm registry version metadata for `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `next`, and `zod` fetched on 2026-04-27.

### Tertiary (LOW confidence)

- None used for implementation recommendations.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - package versions verified against npm and local package files; stack is locked by AGENTS and existing code.
- Architecture: HIGH - based on local repo patterns and official Next/Prisma docs.
- Pitfalls: HIGH - derived from locked billing decisions, healthcare/security docs, and existing DAL/audit patterns.
- Environment: MEDIUM - current machine probes show no local Postgres listener; Docker client exists but daemon/runtime state may change.

**Research date:** 2026-04-27
**Valid until:** 2026-05-27 for architecture and repo patterns; re-check npm/Prisma/Next docs before upgrading packages.
