# Phase 7: Billing Operations - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-27
**Phase:** 07-Billing Operations
**Areas discussed:** Billing Source Linkage, Invoice And Payment Lifecycle, Line Items And Calculations, Billing Surfaces And Permissions

---

## Billing Source Linkage

| Option | Description | Selected |
|--------|-------------|----------|
| Patient plus treatment or appointment | Require patient plus either treatment or appointment; keeps billing tied to real operational work. | yes |
| Patient only | Require patient only; treatment/appointment optional. | |
| Completed treatment only | Require completed treatment only. | |

**User's choice:** User asked the agent to choose the useful option for the app.
**Captured decision:** Require active same-clinic patient plus treatment or appointment context. Prefer completed treatment as the primary source; allow appointment context when no treatment exists.
**Notes:** The selected path improves auditability, avoids loose patient-only financial records, and prevents billing future or speculative work.

### Treatment Relationship

| Option | Description | Selected |
|--------|-------------|----------|
| One billing record per treatment | Simple and prevents duplicate invoices for the same completed treatment. | yes |
| Multiple billing records per treatment | Allows split billing but increases duplicate-billing risk. | |
| Optional context only | No uniqueness rule; treatment is just reference context. | |

**User's choice:** User delegated to the recommended/best choice.
**Captured decision:** One billing record per treatment in MVP.

### Appointment Relationship

| Option | Description | Selected |
|--------|-------------|----------|
| Optional appointment context | Useful when there is no treatment link yet. | yes |
| Required when no treatment exists | Stronger source anchoring but less flexible. | |
| No direct appointment billing | Too rigid for basic visit charges. | |

**User's choice:** User delegated to the recommended/best choice.
**Captured decision:** Appointment is optional context and can support billing when no treatment link exists.

### Eligible Source Records

| Option | Description | Selected |
|--------|-------------|----------|
| Completed treatments and past/completed appointments | Conservative and avoids billing planned future work. | yes |
| Any active treatment or appointment | More flexible but blurs invoice versus estimate behavior. | |
| Patient context regardless of state | Too loose for audit-friendly billing. | |

**User's choice:** User delegated to the recommended/best choice.
**Captured decision:** Create billing records only from completed treatments and past or completed appointments.

---

## Invoice And Payment Lifecycle

| Option | Description | Selected |
|--------|-------------|----------|
| DRAFT, ISSUED, PARTIALLY_PAID, PAID, VOID | Simple invoice-like lifecycle with traceability and no deletion. | yes |
| Rich accounting lifecycle | Add overdue, refunded, write-off, claim statuses, and corrections. | |
| Minimal paid/unpaid state | Too shallow for partial payments and voiding. | |

**User's choice:** User asked the agent to choose the useful option and explain why.
**Captured decision:** Use `DRAFT`, `ISSUED`, `PARTIALLY_PAID`, `PAID`, and `VOID`.
**Notes:** This lifecycle gives billing staff enough operational control without implying payment gateway, insurance, refund, or accounting integration support.

### Payment Tracking

| Option | Description | Selected |
|--------|-------------|----------|
| Aggregate amount paid | Track `amountPaid`, balance, and `paidAt` without transaction rows. | yes |
| Payment transaction ledger | More complete long term but too much for MVP without payment processing. | |
| No payment amount | Too weak for billing balance tracking. | |

**User's choice:** User delegated to the recommended/best choice.
**Captured decision:** Track aggregate payment amount only in Phase 7.

---

## Line Items And Calculations

| Option | Description | Selected |
|--------|-------------|----------|
| Server-calculated Decimal totals | Require line items, Decimal money fields, server-side line totals and record totals. | yes |
| Manual totals | Simpler UI but error-prone for financial data. | |
| Full accounting calculation model | Per-line tax/discount, ledgers, refunds, and payment transactions. | |

**User's choice:** User said to use all recommended and best choices.
**Captured decision:** Use Decimal money fields, require at least one line item, compute line totals and record totals server-side, and keep discount/tax as record-level amounts.
**Notes:** This protects accuracy without building a full accounting engine.

### Currency

| Option | Description | Selected |
|--------|-------------|----------|
| Single MVP currency | Use `USD` unless clinic settings provide a safer default. | yes |
| Multi-currency | Adds reporting, validation, and formatting complexity. | |

**User's choice:** User delegated to the recommended/best choice.
**Captured decision:** Use one MVP currency.

---

## Billing Surfaces And Permissions

| Option | Description | Selected |
|--------|-------------|----------|
| Compact operational billing module | `/billing` list plus create/detail/edit/payment surfaces, with linked panels on patient/treatment/appointment detail only for billing-capable roles. | yes |
| Broad accounting dashboard | Adds analytics/accounting scope beyond MVP. | |
| Patient-detail-only billing | Hides too much operational billing workflow from billing admins. | |

**User's choice:** User said to use all recommended and best choices.
**Captured decision:** Add a compact `/billing` module with dedicated record surfaces and permission-aware linked panels.
**Notes:** Billing details should be hidden from roles without `billing.read`; no disabled financial teasers.

### Permissions

| Option | Description | Selected |
|--------|-------------|----------|
| Preserve existing capability map | Owners and billing admins can read/write billing; other roles do not see billing by default. | yes |
| Let all patient readers see billing | Too broad for financial privacy. | |
| Let clinical roles create treatment bills | Useful later but not aligned with current narrower billing permission posture. | |

**User's choice:** User delegated to the recommended/best choice.
**Captured decision:** Preserve current billing capability boundaries.

---

## the agent's Discretion

- User delegated all remaining choices to the agent's recommended/best options.
- Exact route/component breakdown, helper naming, due-date implementation, validation lengths, and UI composition are left to downstream research/planning as long as the decisions in CONTEXT.md are preserved.

## Deferred Ideas

- Payment gateway processing, refunds, transaction ledger, tender details, insurance claims, write-offs, correction/reopen flows, patient-facing invoices, multi-currency, tax tables, accounting exports, billing audit UI, and AI billing assistance.
