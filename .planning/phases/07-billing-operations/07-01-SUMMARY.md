---
phase: 07-billing-operations
plan: "01"
subsystem: database
tags: [billing, prisma, decimal, zod, seed-data]

requires:
  - phase: 06-treatments
    provides: Completed treatment records and appointment linkage for billing sources
provides:
  - BillingStatus enum plus BillingRecord and BillingLineItem Prisma models
  - Server-only Prisma Decimal billing total calculations
  - Billing lifecycle helpers for terminal and payment-derived statuses
  - Strict Zod billing input contracts
  - Synthetic demo billing records for treatment-linked and appointment-linked workflows
affects: [billing-operations, audit-logs, dashboard, patient-crm, treatments, appointments]

tech-stack:
  added: []
  patterns:
    - Prisma Decimal monetary fields with server-side Decimal arithmetic
    - Tenant-scoped billing schema with clinic-unique billing numbers
    - Server-only billing helpers and strict validation schemas

key-files:
  created:
    - src/lib/billing/calculations.ts
    - src/lib/billing/lifecycle.ts
    - src/lib/validations/billing.ts
  modified:
    - prisma/schema.prisma
    - prisma/seed.ts

key-decisions:
  - "Billing records and line items are tenant-owned records with explicit clinicId fields and Decimal money storage."
  - "Treatment-linked billing is unique per treatment in MVP; appointment-linked billing remains optional context."
  - "Demo billing seed cleanup runs before treatment reseeding so restrictive treatment billing relations remain rerunnable."

patterns-established:
  - "Billing calculations parse form strings into Prisma.Decimal and compute stored totals server-side."
  - "Billing status helpers preserve terminal PAID and VOID states while deriving ISSUED, PARTIALLY_PAID, or PAID from aggregate payment values."
  - "Billing validation normalizes empty optional IDs to undefined and keeps note and line-item text bounded."

requirements-completed: [BILL-01, BILL-02]

duration: 4 min
completed: 2026-04-27
---

# Phase 07 Plan 01: Billing Data Foundation Summary

**Tenant-scoped billing schema with Prisma Decimal totals, lifecycle contracts, strict validation, and synthetic treatment or appointment-linked seed records**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-27T01:15:50Z
- **Completed:** 2026-04-27T01:20:34Z
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments

- Added `BillingStatus`, `BillingRecord`, and `BillingLineItem` with explicit `clinicId`, Decimal money fields, source relations, line items, clinic-unique billing numbers, and one-record-per-treatment enforcement.
- Added server-only billing calculation and lifecycle helpers for downstream DAL and Server Action workflows.
- Added strict billing validation schemas for lists, create/update, issue, payment update, and void flows.
- Added synthetic demo billing seed data for one issued treatment-linked record and one draft appointment-linked record without deferred payment, insurance, portal, or AI scope.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add billing schema and relations** - `3a63e59` (feat)
2. **Task 2: Create Decimal calculation, lifecycle, and validation contracts** - `807d894` (feat)
3. **Task 3: Seed synthetic billing records** - `cb8eb66` (feat)

**Plan metadata:** recorded in final docs commit.

## Files Created/Modified

- `prisma/schema.prisma` - Adds billing enum, records, line items, Decimal fields, tenant relations, and indexes.
- `src/lib/billing/calculations.ts` - Computes billing line totals, subtotal, discount, tax, total, amount paid, and balance with `Prisma.Decimal`.
- `src/lib/billing/lifecycle.ts` - Defines terminal billing statuses and payment-derived status helpers.
- `src/lib/validations/billing.ts` - Defines strict Zod contracts and inferred types for billing filters and mutations.
- `prisma/seed.ts` - Seeds demo-only billing records linked to completed treatment and completed appointment context.

## Decisions Made

- Billing monetary values use Prisma Decimal fields and `Prisma.Decimal` arithmetic; JavaScript float parsing is not used as the source of truth.
- The MVP schema enforces one billing record per treatment with `treatmentId @unique`, while appointment linkage remains non-unique optional context.
- Billing seed cleanup runs before treatment deletion to keep repeated seed runs compatible with the restrictive treatment relation.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Regenerated Prisma client for BillingStatus types**
- **Found during:** Task 2 (Create Decimal calculation, lifecycle, and validation contracts)
- **Issue:** `tsc` could not import `BillingStatus` from `@prisma/client` until the generated client reflected the new schema enum.
- **Fix:** Ran `npx prisma generate` after the schema commit.
- **Files modified:** Generated ignored Prisma client files under `node_modules`.
- **Verification:** `npm run lint` and `npx tsc --noEmit --pretty false` passed.
- **Committed in:** No source commit required; generated output is ignored.

**2. [Rule 1 - Bug] Made billing seed cleanup happen before treatment reseeding**
- **Found during:** Task 3 (Seed synthetic billing records)
- **Issue:** The existing seed deletes treatments on each run; after adding restrictive treatment-linked billing records, future seed reruns would fail unless billing rows were deleted first.
- **Fix:** Added `billingLineItem.deleteMany` and `billingRecord.deleteMany` before treatment deletion and before creating new demo billing records.
- **Files modified:** `prisma/seed.ts`
- **Verification:** `npx prisma validate`, `npm run lint`, and `npx tsc --noEmit --pretty false` passed.
- **Committed in:** `cb8eb66`

---

**Total deviations:** 2 auto-fixed (1 blocking, 1 bug)
**Impact on plan:** Both fixes preserve the intended billing foundation and seed behavior without adding deferred scope.

## Issues Encountered

None.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 07-02. Downstream billing DAL, Server Actions, and UI flows can now rely on tenant-scoped billing records, Decimal money helpers, lifecycle helpers, validation schemas, and demo billing records.

## Self-Check: PASSED

- Confirmed key files exist: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/billing/calculations.ts`, `src/lib/billing/lifecycle.ts`, `src/lib/validations/billing.ts`, and this summary.
- Confirmed task commits exist: `3a63e59`, `807d894`, and `cb8eb66`.

---
*Phase: 07-billing-operations*
*Completed: 2026-04-27*
