---
status: partial
phase: 08-ai-draft-assistant
source: [08-VERIFICATION.md]
started: 2026-04-27T19:51:17+06:00
updated: 2026-04-27T19:51:17+06:00
---

# Phase 08 Human UAT

## Current Test

[awaiting human testing]

## Tests

### 1. Role-Switched AI Request And Review UAT

expected: Owner or dentist can request and review drafts; dental assistant can request but cannot approve, reject, or discard; receptionist and billing admin see no `/ai`, dashboard AI quick actions, patient AI panels, appointment AI panels, treatment AI panels, or disabled AI teasers.
result: [pending]

### 2. AI Artifact Review Workflow Runtime UAT

expected: Generated artifacts can be opened from `/ai/[id]`, approved, rejected, or discarded by authorized reviewers, and review changes update only AI artifact status/reviewer fields without changing patient, appointment, treatment, billing, or communication records.
result: [pending]

### 3. Persisted AI Audit Redaction Inspection

expected: AI audit rows contain action/entity/status/type/correlation tokens only, with no prompt text, output text, patient names, appointment reasons, treatment notes, billing data, provider payloads, or before/after snapshots.
result: [pending]

### 4. Mock Provider Fallback Runtime UAT

expected: With `OPENAI_API_KEY` unset, draft generation returns deterministic synthetic output while preserving RBAC, audit, and draft-only UX.
result: [pending]

## Summary

total: 4
passed: 0
issues: 0
pending: 4
skipped: 0
blocked: 0

## Gaps
