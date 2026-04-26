---
phase: 06
slug: treatments
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-27
---

# Phase 06 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None installed; Vitest and Playwright are deferred |
| **Config file** | none |
| **Quick run command** | `npx prisma validate && npm run lint` |
| **Full suite command** | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` |
| **Estimated runtime** | ~45 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx prisma validate && npm run lint`
- **After every plan wave:** Run `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 45 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 06-01-* | 01 | 1 | TRT-01, TRT-02, TRT-03, TRT-04 | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | pending |
| 06-02-* | 02 | 2 | TRT-01, TRT-02, TRT-04 | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | pending |
| 06-03-* | 03 | 2 | TRT-01, TRT-02, TRT-03, TRT-04 | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | pending |
| 06-04-* | 04 | 3 | TRT-01, TRT-02, TRT-03, TRT-04 | static + manual audit review | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | pending |

---

## Wave 0 Requirements

- [ ] No automated test framework is installed; do not add Vitest or Playwright in Phase 6 unless project policy changes.
- [ ] Plan manual smoke steps for owner, dentist, and dental assistant treatment access.
- [ ] Plan denial checks for receptionist and billing admin treatment access.
- [ ] Plan manual smoke steps for treatment creation, appointment linking, staff assignment, valid and invalid status transitions, terminal read-only behavior, and redacted audit metadata.
- [ ] No `typecheck` npm script exists; use `npx tsc --noEmit --pretty false`.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Clinical staff create treatment for same-clinic active patient | TRT-01 | No browser test framework is installed | Sign in as owner, dentist, and dental assistant demo users; create a treatment for a demo active patient; confirm receptionist and billing admin cannot reach create route or action. |
| Appointment and staff linking validates clinic, patient, and active clinical role | TRT-02 | Cross-record negative cases need runtime smoke until tests exist | Create linked treatment from an accessible appointment; attempt mismatched patient/appointment and non-clinical staff assignment through action-level validation paths; confirm safe validation errors. |
| Status workflow allows only locked transitions and terminal states | TRT-03 | No unit test framework is installed | Confirm PLANNED -> IN_PROGRESS, PLANNED -> COMPLETED, PLANNED -> CANCELLED, IN_PROGRESS -> COMPLETED, and IN_PROGRESS -> CANCELLED work; confirm COMPLETED/CANCELLED cannot transition further. |
| Draft notes remain bounded, human-authored, and redacted from audit metadata | TRT-04 | Requires UI copy and audit metadata inspection | Confirm labels use "draft operational notes"; inspect audit metadata for field names/status tokens only, with no title, code, summary, draft notes, patient name, appointment reason, or full snapshots. |

---

## Validation Sign-Off

- [x] All tasks have static validation commands or manual smoke coverage
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 records the missing automated test framework explicitly
- [x] No watch-mode flags
- [x] Feedback latency < 45s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-04-27 for planning
