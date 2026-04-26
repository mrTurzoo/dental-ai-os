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
| 06-01-* | 01 | 1 | TRT-01, TRT-02, TRT-03, TRT-04 | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | complete |
| 06-02-* | 02 | 2 | TRT-01, TRT-02, TRT-04 | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | complete |
| 06-03-* | 03 | 3 | TRT-01, TRT-02, TRT-03, TRT-04 | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file | complete |
| 06-04-* | 04 | 4 | TRT-01, TRT-02, TRT-03, TRT-04 | static + manual audit review | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-treatments-static.mjs` | `scripts/verify-treatments-static.mjs` | complete |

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

## Treatment validation evidence

Full Phase 6 gate run on 2026-04-27:

`cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-treatments-static.mjs"`

| Command | Status | Evidence |
|---------|--------|----------|
| `npx prisma validate` | pass | Prisma reported `prisma/schema.prisma` is valid. |
| `npm run lint` | pass | ESLint completed without findings. |
| `npx tsc --noEmit --pretty false` | pass | TypeScript completed without diagnostics. |
| `node scripts/verify-treatments-static.mjs` | pass | Printed `Phase 6 treatment static verification passed.` |

The raw `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-treatments-static.mjs` command uses shell chaining that this Windows PowerShell version does not parse. The gate was run through `cmd /c` to preserve the exact `&&` semantics.

## Treatment manual smoke instructions

1. Owner access: sign in as the demo clinic owner and open `/treatments`; confirm the treatment list loads, the `Create treatment` action appears, and treatment details are reachable.
2. Dentist access: sign in as a demo dentist and open `/treatments`; confirm the treatment list, create flow, edit flow, and status actions are available.
3. Dental assistant access: sign in as a demo dental assistant and open `/treatments`; confirm the treatment list, create flow, edit flow, and status actions are available.
4. Receptionist denial: sign in as a demo receptionist and open `/treatments`; confirm the generic message `Treatment access requires clinical treatment permissions.` appears and no treatment records are exposed.
5. Billing admin denial: sign in as a demo billing admin and open `/treatments`; confirm the same generic treatment permission denial appears and no treatment records are exposed.
6. Active patient creation: use `Create treatment` to create a treatment for an active same-clinic patient; confirm the record defaults to `PLANNED`, redirects to detail, and appears on the patient detail treatment panel.
7. Archived patient rejection: attempt to create a treatment for an archived patient through the action path; confirm the safe validation error says archived patients cannot receive new treatments.
8. Appointment link validation: create a linked treatment for a same-clinic appointment and matching patient; then attempt a wrong-patient appointment and a wrong-clinic appointment and confirm both are rejected with generic same-clinic appointment validation.
9. Dentist assignment validation: assign a same-clinic active `DENTIST`; then attempt to assign a non-DENTIST membership in the dentist field and confirm it is rejected.
10. Dental assistant assignment validation: assign a same-clinic active `DENTAL_ASSISTANT`; then attempt to assign a non-DENTAL_ASSISTANT membership in the assistant field and confirm it is rejected.
11. Valid transition `PLANNED -> IN_PROGRESS`: start a planned treatment and confirm status updates to `IN_PROGRESS`.
12. Valid transition `PLANNED -> COMPLETED`: complete a planned treatment and confirm status updates to `COMPLETED` with a completed timestamp.
13. Valid transition `PLANNED -> CANCELLED`: cancel a planned treatment and confirm status updates to `CANCELLED` without a completed timestamp.
14. Valid transition `IN_PROGRESS -> COMPLETED`: complete an in-progress treatment and confirm status updates to `COMPLETED` with a completed timestamp.
15. Valid transition `IN_PROGRESS -> CANCELLED`: cancel an in-progress treatment and confirm status updates to `CANCELLED` without a completed timestamp.
16. Terminal `COMPLETED` behavior: open a completed treatment and confirm edit and status transition controls are absent; direct edit/action attempts should be rejected.
17. Terminal `CANCELLED` behavior: open a cancelled treatment and confirm edit and status transition controls are absent; direct edit/action attempts should be rejected.
18. Audit metadata: inspect treatment audit events and confirm metadata contains only `changedFields`, `previousStatus`, `newStatus`, and safe correlation identifiers such as `correlationId`, `requestId`, or `workflowId`; confirm it does not include patient names, appointment reasons, title, code, summary, draft notes, or before/after snapshots.
19. Note language: confirm the create/edit/detail UI uses `Draft operational note` and `Human-authored staff note for operational context only.` and does not use diagnostic, recommendation, approval, AI-generation, billing automation, imaging, odontogram, or procedure catalog language.

## Forbidden treatment scope evidence

The static verifier found no matches in treatment implementation files for forbidden clinical, AI, billing, imaging, delete, correction, or scoped reopen workflow/control markers including `diagnosis`, `recommendation`, `AI-generated`, `procedure catalog`, `billing automation`, `odontogram`, `radiograph`, `deleteTreatment`, `correction`, `Reopen treatment`, `reopenTreatment`, `value="REOPEN"`, `REOPENED`, `/reopen`, `reopenAction`, and `reopenRoute`.

Terminal explanatory copy containing `reopened` is allowed because the Phase 6 UI-SPEC requires users to understand completed and cancelled treatments cannot be edited or reopened in Phase 6.
