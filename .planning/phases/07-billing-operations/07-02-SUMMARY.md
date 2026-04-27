---
phase: 07-billing-operations
plan: "02"
subsystem: billing
tags: [billing, server-actions, rbac, audit, nextjs, prisma-decimal]

requires:
  - phase: 07-billing-operations
    provides: Billing schema, Decimal calculation helpers, lifecycle helpers, and validation schemas from Plan 07-01
provides:
  - Server-only billing DAL with tenant-scoped reads, source eligibility validation, and mutation workflows
  - Audited billing Server Actions with redacted metadata and linked route revalidation
  - Billing create, draft edit, and aggregate payment update workflow pages
affects: [billing-operations, patient-crm, treatments, appointments, dashboard, audit-logs]

tech-stack:
  added: []
  patterns:
    - Server-only DAL functions re-authorize with billing.read or billing.write before all billing reads and mutations
    - Server Actions validate form payloads, delegate to DAL mutations, write redacted audit events, and redirect with safe status tokens
    - Client billing form is only a workflow surface; all totals and lifecycle checks are recomputed server-side

key-files:
  created:
    - src/lib/billing/billing.ts
    - src/app/billing/actions.ts
    - src/app/billing/_components/billing-form-state.ts
    - src/app/billing/_components/billing-form.tsx
    - src/app/billing/new/page.tsx
    - src/app/billing/[id]/edit/page.tsx
    - src/app/billing/[id]/payment/page.tsx
  modified: []

key-decisions:
  - "Billing mutations remain centralized in a server-only DAL; UI forms are workflow surfaces and never security boundaries."
  - "Billing audit metadata is limited to changed field names and status tokens; patient names, line items, notes, totals, and payment amounts are excluded."
  - "Phase 7 payment updates track aggregate amount paid only and do not introduce transaction ledgers, tenders, refunds, gateways, insurance, or write-offs."

patterns-established:
  - "Billing source resolution requires an active same-clinic patient plus a completed unbilled treatment or eligible past/completed appointment."
  - "Draft billing edits replace line items transactionally and recompute all Decimal totals on the server."
  - "Payment update routes render closed-state copy for PAID and VOID records instead of mutation controls."

requirements-completed: [BILL-01, BILL-02, BILL-03]

duration: 9 min
completed: 2026-04-27
---

# Phase 07 Plan 02: Billing Operations Workflow Summary

**Server-only billing mutations with Decimal recomputation, redacted audit actions, and dedicated create, draft edit, and aggregate payment pages**

## Performance

- **Duration:** 9 min
- **Started:** 2026-04-27T01:25:10Z
- **Completed:** 2026-04-27T01:33:54Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- Added a tenant-scoped billing DAL that enforces `billing.read`/`billing.write`, active patient validation, eligible treatment or appointment sources, draft-only edits, issue/payment/void lifecycle rules, and Decimal total recomputation.
- Added audited billing Server Actions for create, update, issue, payment update, paid transition, and void workflows with redacted audit metadata only.
- Added the billing form state, client form boundary, creation page, draft edit page, and aggregate payment update page using the Phase 7 UI contract and forbidden-scope boundaries.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build server-only billing DAL and mutation functions** - `e508c39` (feat)
2. **Task 2: Add audited billing Server Actions** - `9a1741a` (feat)
3. **Task 3: Build billing create, draft edit, and payment pages** - `1a4cc6d` (feat)

**Plan metadata:** recorded in final docs commit.

## Files Created/Modified

- `src/lib/billing/billing.ts` - Server-only billing DTOs, reads, source validators, and create/update/issue/payment/void mutations.
- `src/app/billing/actions.ts` - Billing Server Actions with validation, DAL delegation, redacted audit writes, revalidation, and redirects.
- `src/app/billing/_components/billing-form-state.ts` - Serializable billing form action state and field union.
- `src/app/billing/_components/billing-form.tsx` - Create/edit client form with source selection, line items, server-authoritative total preview copy, and bounded operational note.
- `src/app/billing/new/page.tsx` - Dedicated billing creation page with optional source defaults.
- `src/app/billing/[id]/edit/page.tsx` - Dedicated draft-only billing edit page.
- `src/app/billing/[id]/payment/page.tsx` - Dedicated aggregate payment update page with paid/void closed states.

## Decisions Made

- Billing writes stay behind the DAL and re-check `billing.write`; pages and forms do not act as authorization boundaries.
- Audit metadata remains redacted to `changedFields`, `previousStatus`, and `newStatus`.
- Aggregate payment updates are limited to amount paid and paid date; deferred payment gateway, tender, insurance, refund, write-off, claim, and AI content remained out of scope.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## Known Stubs

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

Ready for Plan 07-03. Billing write workflows now exist behind tenant validation, RBAC, server-side Decimal math, lifecycle gates, and audit redaction. Downstream list/detail and patient/treatment/appointment/dashboard integrations can call the DAL and actions from this plan.

## Verification

- `npx prisma validate` passed.
- `npm run lint` passed.
- `npx tsc --noEmit --pretty false` passed.
- Plan acceptance greps for billing DAL, audited actions, workflow pages, and forbidden billing scope passed.

## Self-Check: PASSED

- Confirmed key files exist: `src/lib/billing/billing.ts`, `src/app/billing/actions.ts`, `src/app/billing/_components/billing-form-state.ts`, `src/app/billing/_components/billing-form.tsx`, `src/app/billing/new/page.tsx`, `src/app/billing/[id]/edit/page.tsx`, `src/app/billing/[id]/payment/page.tsx`, and this summary.
- Confirmed task commits exist: `e508c39`, `9a1741a`, and `1a4cc6d`.

---
*Phase: 07-billing-operations*
*Completed: 2026-04-27*
