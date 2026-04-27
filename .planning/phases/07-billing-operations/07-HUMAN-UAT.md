---
status: partial
phase: 07-billing-operations
source: [07-VERIFICATION.md]
started: 2026-04-27T09:10:22Z
updated: 2026-04-27T09:10:22Z
---

# Phase 7: Billing Operations Human UAT

## Current Test

[awaiting human testing]

## Tests

### 1. Role-switched billing visibility UAT

expected: Owner and billing admin can see billing routes and panels; dentist, receptionist, and dental assistant do not see billing routes, patient financial panels, dashboard billing counts, or disabled financial teasers.
result: [pending]

### 2. Billing workflow runtime UAT

expected: Billing admin can create a draft from a completed same-clinic treatment or eligible appointment, issue it, update payment to PARTIALLY_PAID and PAID, and cannot create a duplicate treatment-linked billing record.
result: [pending]

### 3. Persisted billing audit row inspection

expected: Billing audit rows contain action/entity/status tokens and changed field names only, without patient names, line-item descriptions, notes, totals, amounts paid, balances, or snapshots.
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
