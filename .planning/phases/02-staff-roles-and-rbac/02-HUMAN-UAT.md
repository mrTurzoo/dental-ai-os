---
status: approved
phase: 02-staff-roles-and-rbac
source:
  - 02-VERIFICATION.md
started: 2026-04-25T04:57:35Z
updated: 2026-04-25T09:36:39Z
---

# Phase 2 Human UAT

## Current Test

Approved by the user on 2026-04-25 after human/browser testing.

## Tests

### 1. Owner Staff Roles browser flow

expected: Seed demo data, run the app, load `/settings/staff` as the default owner, see current clinic staff, create a staff membership, update a role, deactivate it, and reactivate it without seeing delete or invite controls.
result: passed

### 2. Non-owner and inactive denial smoke test

expected: With `DEMO_USER_EMAIL` set to active non-owner and inactive seeded users, `/settings/staff` and staff mutation posts fail closed with safe generic denial.
result: passed

### 3. Staff Roles UI quality

expected: `/settings/staff` remains a narrow, owner-only healthcare SaaS settings surface with approved fields, usable responsive controls, and no broader employee-directory scope.
result: passed

## Summary

total: 3
passed: 3
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
