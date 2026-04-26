---
status: partial
phase: 04-patient-crm
source: [04-VERIFICATION.md]
started: 2026-04-26T06:18:49Z
updated: 2026-04-26T06:18:49Z
---

# Phase 04 Patient CRM Human UAT

## Current Test

awaiting human testing

## Tests

### 1. RBAC smoke
expected: Read/write roles see only permitted Patient CRM controls; direct mutation attempts without patients.write fail server-side.
result: pending

### 2. Tenant isolation smoke
expected: Patient list, detail, create, edit, and archive operate only on active clinic records; no cross-clinic patient search appears.
result: pending

### 3. Archive behavior smoke
expected: Archiving sets ARCHIVED plus archivedAt, keeps the patient in archived view, exposes no delete or restore controls, and writes redacted audit metadata.
result: pending

### 4. UI smoke
expected: /patients, /patients/new, /patients/[id], and /patients/[id]/edit render required copy, safe validation errors, success notices, and no sensitive values in global notices.
result: pending

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
