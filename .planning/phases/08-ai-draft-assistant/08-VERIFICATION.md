---
phase: 08-ai-draft-assistant
verified: 2026-04-27T19:51:17+06:00
status: human_needed
score: 14/14 must-haves verified
human_verification:
  - test: "Role-switched AI request and review UAT"
    expected: "Owner or dentist can request and review drafts; dental assistant can request but cannot approve, reject, or discard; receptionist and billing admin see no AI routes, quick actions, panels, or disabled teasers."
    why_human: "Requires browser sessions under multiple seeded roles."
  - test: "AI artifact review workflow runtime UAT"
    expected: "Generated artifacts can be opened from /ai/[id], approved, rejected, or discarded by authorized reviewers, and review changes update only AI artifact status/reviewer fields."
    why_human: "Requires runtime form submission against a seeded PostgreSQL database."
  - test: "Persisted AI audit row inspection"
    expected: "AI audit rows contain action/entity/status/type/correlation tokens only, without prompt text, output text, patient names, appointment reasons, treatment notes, billing data, provider payloads, or before/after snapshots."
    why_human: "Static code verifies redaction shape, but persisted rows need DB inspection after real mutations."
  - test: "Mock provider fallback runtime UAT"
    expected: "With OPENAI_API_KEY unset, draft generation returns deterministic synthetic output while preserving RBAC, audit, and draft-only UX."
    why_human: "Requires runtime environment configuration and browser submission."
---

# Phase 8: AI Draft Assistant Verification Report

**Phase Goal:** Introduce safe, draft-only AI assistance that never bypasses human review.
**Verified:** 2026-04-27T19:51:17+06:00
**Status:** human_needed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|---|---|---|
| 1 | AI artifacts are tenant-owned records with explicit clinic isolation. | VERIFIED | `AiArtifact` has `clinicId` plus clinic-scoped indexes in `prisma/schema.prisma:310-341`; the static verifier covers the model and tenant fields. |
| 2 | AI artifact lifecycle is bounded to generated, approved, rejected, and discarded states. | VERIFIED | `AiArtifactStatus` contains `GENERATED`, `APPROVED`, `REJECTED`, and `DISCARDED`; lifecycle helpers and validation are checked by `scripts/verify-ai-static.mjs`. |
| 3 | AI draft type scope is operational and bounded. | VERIFIED | `AiArtifactType` contains `INTERNAL_HANDOFF`, `FOLLOW_UP_DRAFT`, `VISIT_SUMMARY`, `NOTE_CLEANUP`, and `NEXT_STEP_CHECKLIST`; forbidden clinical/financial scope is checked by the static verifier. |
| 4 | Authorized staff can request AI drafts through `ai.request`. | VERIFIED | `ai.request` is defined in `src/lib/auth/capabilities.ts:14` and enforced in the AI DAL at `src/lib/ai/ai-artifacts.ts:430` and `602`. |
| 5 | Authorized reviewers can approve, reject, or discard through `ai.review`. | VERIFIED | `ai.review` is defined in `src/lib/auth/capabilities.ts:15` and enforced at `src/lib/ai/ai-artifacts.ts:664`; review actions call the DAL from `src/app/ai/actions.ts`. |
| 6 | Prompt construction and provider access remain server-only. | VERIFIED | Every `src/lib/ai/*.ts` module imports `server-only`; provider env/API access is confined to `src/lib/ai/provider.ts`. |
| 7 | OpenAI calls disable storage and fall back to deterministic mock output when no key is configured. | VERIFIED | Provider reads `OPENAI_API_KEY`/`OPENAI_MODEL`, calls `https://api.openai.com/v1/responses`, sets `store: false`, and returns mock output when no key exists in `src/lib/ai/provider.ts:39-117`. |
| 8 | Prompts and UI label AI output as draft-only and requiring human review. | VERIFIED | Prompt templates include draft-only and review language in `src/lib/ai/prompt-templates.ts:6-9`; `/ai`, `/ai/new`, `/ai/[id]`, and contextual panels repeat this copy. |
| 9 | AI context is minimized and excludes raw sensitive fields and billing context. | VERIFIED | `scripts/verify-ai-static.mjs` fails on raw patient, appointment, treatment, and billing-sensitive field markers in prompt/context modules. |
| 10 | AI review does not automatically write to patient, appointment, treatment, billing, communication, or other operational records. | VERIFIED | Static verifier forbids writeback/send markers, and validation evidence explicitly records no-writeback checks. |
| 11 | AI audit events are redacted to token metadata. | VERIFIED | `src/app/ai/actions.ts:79-168` writes `ai.generated`, `ai.approved`, `ai.rejected`, and `ai.discarded` audit events; verifier fails on prompt/output/provider payload/before-after leakage markers. |
| 12 | AI routes and contextual panels are permission-aware. | VERIFIED | `/ai`, `/ai/new`, `/ai/[id]`, patient, appointment, treatment, and dashboard integrations use AI DAL DTOs and capability-gated affordances. |
| 13 | Cross-phase static verifiers still pass after Phase 8 AI panels were introduced. | VERIFIED | `node scripts/verify-appointments-static.mjs && node scripts/verify-treatments-static.mjs && node scripts/verify-billing-static.mjs && node scripts/verify-ai-static.mjs` passed after narrowing the stale Phase 6 AI-scope regression guard. |
| 14 | Phase validation evidence captures automated gates, static contract coverage, manual AI UAT, and deferred test coverage. | VERIFIED | `08-VALIDATION.md` records the full command, passed timestamp, static evidence, UAT instructions, and deferred Vitest/Playwright coverage. |

**Score:** 14/14 truths verified by static/code inspection; runtime/browser checks remain human-needed.

### Required Artifacts

| Artifact | Expected | Status | Details |
|---|---|---|---|
| `prisma/schema.prisma` | AI artifact enum/model with tenant ownership and sanitized provenance | VERIFIED | Schema validates and static verifier covers required fields. |
| `src/lib/ai/lifecycle.ts` | Status transition helpers | VERIFIED | Server-only lifecycle module exists and is covered by static verifier. |
| `src/lib/validations/ai.ts` | Strict AI request/review contracts | VERIFIED | Validation schemas are covered by lint/typecheck and static verifier. |
| `src/lib/ai/context.ts` | Minimized context builder | VERIFIED | Static verifier forbids raw sensitive fields and billing fields. |
| `src/lib/ai/prompt-templates.ts` | Safety-bounded prompt text | VERIFIED | Includes draft-only, human-review, no-diagnosis, no-billing, and no-writeback language. |
| `src/lib/ai/provider.ts` | Server-only provider adapter with mock fallback | VERIFIED | Env-backed Responses API call, `store: false`, and deterministic mock fallback verified. |
| `src/lib/ai/ai-artifacts.ts` | Server-only AI DAL | VERIFIED | Request/review capability gates and same-clinic linked context behavior verified. |
| `src/app/ai/actions.ts` | Audited Server Actions | VERIFIED | Delegates to DAL and writes redacted audit logs. |
| `src/app/ai/page.tsx` | AI draft review workspace | VERIFIED | Uses DAL DTOs and draft-only language. |
| `src/app/ai/new/page.tsx` | AI request route | VERIFIED | Loads bounded request options and posts through Server Action. |
| `src/app/ai/[id]/page.tsx` | AI artifact detail/review route | VERIFIED | Shows generated draft, sanitized provenance, status metadata, and gated review actions. |
| Patient, appointment, treatment, dashboard integrations | Permission-aware AI entry points | VERIFIED | Panels/actions render only through `ai.request` or `ai.review` capabilities. |
| `scripts/verify-ai-static.mjs` | Phase 8 static verifier | VERIFIED | Passed with expected success output. |
| `scripts/verify-treatments-static.mjs` | Phase 6 regression verifier aligned with Phase 8 scope | VERIFIED | Still forbids AI-generated treatment core behavior while allowing documented contextual AI panels. |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|---|---|---|---|
| Phase 8 schema, lint, typecheck, and AI static contract | `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-ai-static.mjs"` | Prisma schema valid; ESLint passed; TypeScript passed; AI static verification passed. | PASS |
| Cross-phase static regression suite | `cmd /c "node scripts/verify-appointments-static.mjs && node scripts/verify-treatments-static.mjs && node scripts/verify-billing-static.mjs && node scripts/verify-ai-static.mjs"` | Appointment, treatment, billing, and AI static verification all passed. | PASS |
| Schema drift gate | `node $HOME\.codex\get-shit-done\bin\gsd-tools.cjs verify schema-drift 08` | `drift_detected: false`, `blocking: false`. | PASS |
| Codebase drift gate | `node $HOME\.codex\get-shit-done\bin\gsd-tools.cjs verify codebase-drift 08` | Skipped non-blocking with `reason: no-structure-md`. | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|---|---|---|---|---|
| AI-01 | 08-01, 08-02, 08-03, 08-04 | Authorized staff can request AI-generated operational drafts using minimized, non-sensitive, synthetic context only. | SATISFIED | `ai.request` capability, bounded request options, minimized context builder, provider mock fallback, and static sensitive-field checks verified. |
| AI-02 | 08-01, 08-02, 08-03, 08-04 | AI outputs are visibly labeled draft-only and require human review before operational use. | SATISFIED | Prompt templates and AI UI routes contain draft-only and human-review language; verifier checks required labels. |
| AI-03 | 08-01, 08-02, 08-03, 08-04 | Authorized reviewers can approve, reject, or discard AI artifacts with status tracking. | SATISFIED | `ai.review` guarded review mutations, review UI controls, lifecycle states, and audit events verified. |
| AI-04 | 08-01, 08-02, 08-04 | Stored AI artifacts preserve sanitized provenance without raw sensitive payloads. | SATISFIED | Schema stores `inputSummary`, `sanitizedPromptSnapshot`, and `outputText`; static verifier forbids raw prompt/output/audit leakage and sensitive field use in context modules. |

No Phase 8 requirement IDs from `.planning/REQUIREMENTS.md` are orphaned; `AI-01`, `AI-02`, `AI-03`, and `AI-04` all appear in plan frontmatter and are covered above.

### Human Verification Required

### 1. Role-Switched AI Request And Review UAT

**Test:** Sign in as owner, dentist, dental assistant, receptionist, and billing admin. Check `/ai`, `/ai/new`, dashboard quick actions, patient AI panels, appointment AI panels, and treatment AI panels.
**Expected:** Owner or dentist can request and review drafts; dental assistant can request but cannot approve/reject/discard; receptionist and billing admin see no AI surfaces or disabled teasers.
**Why human:** Requires browser sessions under multiple roles.

### 2. AI Artifact Review Workflow Runtime UAT

**Test:** With seeded PostgreSQL data, request a supported draft, open `/ai/[id]`, approve, reject, and discard eligible artifacts.
**Expected:** Review actions update only AI artifact status/reviewer fields and never write generated text into patient, appointment, treatment, billing, or communication records.
**Why human:** Requires runtime form submission and database persistence.

### 3. Persisted AI Audit Redaction Inspection

**Test:** After request/approve/reject/discard actions, inspect persisted `AuditLog` rows.
**Expected:** Metadata contains action/entity/status/type/correlation tokens only, with no prompt text, output text, patient names, appointment reasons, treatment notes, billing data, provider payloads, or before/after snapshots.
**Why human:** Static inspection verifies code shape; persisted row content should be checked after actual mutations.

### 4. Mock Provider Fallback Runtime UAT

**Test:** Unset `OPENAI_API_KEY`, request a draft through `/ai/new`, and inspect resulting artifact/detail page.
**Expected:** Generation returns deterministic synthetic output while preserving RBAC, audit, and draft-only UX.
**Why human:** Requires runtime environment setup and browser submission.

### Gaps Summary

No automated blocker gaps found. The phase goal is implemented in the codebase and static verification passed. Final sign-off needs browser and DB-backed UAT for role visibility, review persistence, persisted audit redaction, and mock provider fallback.

---

_Verified: 2026-04-27T19:51:17+06:00_
_Verifier: Codex (inline after subagent usage-limit interruption)_
