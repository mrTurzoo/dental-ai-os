---
phase: 07
slug: billing-operations
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-27
---

# Phase 07 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | No automated test framework installed yet; use static validation plus manual UAT |
| **Config file** | `eslint.config.mjs`, `tsconfig.json`, `prisma.config.ts`; no Vitest or Playwright config yet |
| **Quick run command** | `npx prisma validate && npm run lint && npx tsc --noEmit` |
| **Full suite command** | `npx prisma validate && npm run lint && npx tsc --noEmit` plus DB-backed migration/seed/manual billing UAT when PostgreSQL is available |
| **Estimated runtime** | ~30-90 seconds without DB-backed checks |

---

## Sampling Rate

- **After every task commit:** Run `npx prisma validate && npm run lint && npx tsc --noEmit`
- **After every plan wave:** Run `npx prisma validate && npm run lint && npx tsc --noEmit`
- **Before `$gsd-verify-work`:** Static suite must be green; DB-backed checks should run if local PostgreSQL is available
- **Max feedback latency:** 90 seconds for static checks

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 07-01-* | 01 | 1 | BILL-01, BILL-02 | Prisma schema/static | `npx prisma validate && npx tsc --noEmit` | No - Wave 0 | pending |
| 07-02-* | 02 | 2 | BILL-01, BILL-02, BILL-03 | Static + manual UAT | `npm run lint && npx tsc --noEmit` | No - Wave 0 | pending |
| 07-03-* | 03 | 3 | BILL-01, BILL-03 | Static + manual UAT | `npm run lint && npx tsc --noEmit` | No - Wave 0 | pending |
| 07-04-* | 04 | 4 | BILL-01, BILL-02, BILL-03 | Static verifier/manual UAT | `npx prisma validate && npm run lint && npx tsc --noEmit` | No - Wave 0 | pending |

---

## Wave 0 Requirements

- [ ] `scripts/verify-billing-phase.mjs` or equivalent static verifier covering billing schema, Decimal fields, RBAC, audit metadata redaction, source linkage, and forbidden payment-processing scope.
- [ ] Future `src/lib/billing/*.test.ts` unit coverage for Decimal calculations and lifecycle transitions when Vitest is introduced.
- [ ] Future Playwright coverage for billing role visibility when Playwright is introduced.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Create billing from completed treatment and eligible appointment context | BILL-01 | DB-backed browser/test tooling is not installed in this milestone | With PostgreSQL available, seed demo data, sign in as owner or billing admin, create a draft billing record from a completed treatment, confirm patient/source linkage and one-record-per-treatment behavior. |
| Decimal totals, payment status, and balance updates | BILL-02 | Requires runtime form and database verification until billing calculation tests exist | Create line items, discount, tax, and payment updates; verify displayed subtotal, total, amount paid, balance due, and status transitions match Decimal server-side values. |
| Billing access hidden from non-billing roles | BILL-03 | Requires role-switched browser verification until Playwright exists | Compare owner/billing admin against dentist/receptionist/dental assistant; non-billing roles must not see `/billing`, financial patient panels, dashboard billing counts, or disabled billing teasers. |
| Audit metadata redaction | BILL-01, BILL-03 | Requires inspecting persisted audit rows after mutations | Confirm billing audit rows contain clinic/action/entity/status tokens and changed field names only; no patient names, line-item descriptions, notes, prices, totals, amounts paid, or snapshots. |

---

## Validation Sign-Off

- [x] All tasks have automated static verification or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verification
- [x] Wave 0 covers all missing billing verification references
- [x] No watch-mode flags
- [x] Feedback latency < 90s for static checks
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-04-27
