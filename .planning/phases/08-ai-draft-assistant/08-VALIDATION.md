---
phase: 08
slug: ai-draft-assistant
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-27
---

# Phase 08 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Prisma validate, ESLint, TypeScript, deterministic Node static verifier |
| **Config file** | `package.json`, `tsconfig.json`, `eslint.config.mjs`, `prisma.config.ts` |
| **Quick run command** | `node scripts/verify-ai-static.mjs` |
| **Full suite command** | `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-ai-static.mjs"` |
| **Estimated runtime** | ~30 seconds |

## Sampling Rate

- **After every task commit:** Run the task-specific verifier listed in the plan.
- **After every plan wave:** Run `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-ai-static.mjs"` once the static verifier exists.
- **Before `$gsd-verify-work`:** Full suite must be green.
- **Max feedback latency:** 60 seconds.

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 08-01-01 | 01 | 1 | AI-01, AI-03, AI-04 | T-08-01 / T-08-02 | `AiArtifact` is clinic-owned, status-tracked, and linked only to same-clinic optional entities. | schema/static | `npx prisma validate` | pending | pending |
| 08-01-02 | 01 | 1 | AI-01, AI-02 | T-08-03 / T-08-06 | Validation and lifecycle contracts bound draft types, review states, and forbidden status transitions. | lint/type/static | `npm run lint && npx tsc --noEmit --pretty false` | pending | pending |
| 08-01-03 | 01 | 1 | AI-01, AI-04 | T-08-08 | Synthetic seed artifacts contain no real patient data, billing context, prompts, or unsafe examples. | static | `rg -n "AiArtifact|GENERATED|APPROVED" prisma/seed.ts` | pending | pending |
| 08-02-01 | 02 | 2 | AI-01, AI-04 | T-08-03 / T-08-05 | AI provider and prompt construction remain server-only and omit raw sensitive fields. | static/type | `npm run lint && npx tsc --noEmit --pretty false` | pending | pending |
| 08-02-02 | 02 | 2 | AI-01, AI-02, AI-04 | T-08-03 / T-08-06 | Draft requests use minimized context, safe prompts, mock fallback, and no provider payload logging. | static/type | `npm run lint && npx tsc --noEmit --pretty false` | pending | pending |
| 08-02-03 | 02 | 2 | AI-03, AI-04 | T-08-01 / T-08-02 / T-08-04 | Review actions require `ai.review`, update only artifact status/text, and audit redacted status tokens. | static/type | `npm run lint && npx tsc --noEmit --pretty false` | pending | pending |
| 08-03-01 | 03 | 3 | AI-02, AI-03 | T-08-02 / T-08-06 | `/ai` workspace and detail views show draft-only language and review controls only for authorized users. | lint/type/manual | `npm run lint && npx tsc --noEmit --pretty false` | pending | pending |
| 08-03-02 | 03 | 3 | AI-01, AI-02 | T-08-01 / T-08-07 | Patient, appointment, treatment, and dashboard integrations hide AI from roles without AI capabilities and do not add disabled teasers. | lint/type/manual | `npm run lint && npx tsc --noEmit --pretty false` | pending | pending |
| 08-04-01 | 04 | 4 | AI-01, AI-02, AI-03, AI-04 | T-08-01 through T-08-08 | Static verifier proves schema, RBAC, prompt minimization, server-only provider, audit redaction, UI draft labels, and forbidden scope. | static | `node scripts/verify-ai-static.mjs` | pending | pending |
| 08-04-02 | 04 | 4 | AI-01, AI-02, AI-03, AI-04 | T-08-01 through T-08-08 | Validation evidence records automated gates, manual UAT, and deferred test coverage. | documentation/static | `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-ai-static.mjs"` | pending | pending |

## Threat References

| Threat Ref | Threat | Severity | Required Verification |
|------------|--------|----------|-----------------------|
| T-08-01 | Cross-clinic artifact or linked entity access | HIGH | DAL filters by `clinicId`; linked patient/appointment/treatment validation checks same clinic. |
| T-08-02 | Request-only role approves or discards drafts | HIGH | Review mutations call `requireCapability("ai.review")`; UI controls are not the security boundary. |
| T-08-03 | Raw patient, appointment, treatment, or billing content sent to provider | HIGH | Context minimizer and static verifier forbid raw sensitive fields and billing context. |
| T-08-04 | Prompt/output/provider payload leakage in audit logs | HIGH | Audit metadata is token-only and whitelist-compatible. |
| T-08-05 | OpenAI key or provider call leaks to client | HIGH | Provider code lives under server-only `src/lib/ai/`; no provider env access in app/client code. |
| T-08-06 | AI output appears clinically authoritative | HIGH | Prompt and UI include draft-only, human-review, non-diagnostic language. |
| T-08-07 | Approval automatically writes AI text into operational records | HIGH | Review action updates only `AiArtifact`; verifier checks forbidden writeback markers. |
| T-08-08 | Billing or financial context enters Phase 8 AI | HIGH | Billing fields/routes/models are absent from AI context builders and request forms. |

## Wave 0 Requirements

- [ ] `scripts/verify-ai-static.mjs` - static verifier created in Plan 08-04.
- [ ] No new test framework installation; Vitest and Playwright remain deferred by project direction.
- [ ] Existing infrastructure covers `prisma validate`, lint, and TypeScript checks.

## Static Contract Checks

`scripts/verify-ai-static.mjs` must prove:

- `AiArtifact` schema includes explicit `clinicId`, status, type, requester/reviewer memberships, optional patient/appointment/treatment links, sanitized provenance, output text, and timestamps.
- `ai.request` gates draft generation and `ai.review` gates approval/rejection/discard.
- AI provider and prompt construction modules import `server-only`.
- OpenAI access is server-only, env-backed, and has deterministic mock fallback when `OPENAI_API_KEY` is absent.
- Prompt templates prohibit diagnosis, treatment recommendations, medical certainty, billing/collection advice, and automatic record updates.
- AI audit actions are redacted and store no prompt, output, patient names, notes, billing fields, provider payloads, or snapshots.
- `/ai` UI surfaces include draft-only review language.
- Dashboard and contextual patient/appointment/treatment affordances are permission-aware.
- No automatic writes to patient, appointment, treatment, billing, or communication records occur during AI approval.

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Owner/dentist request and review | AI-01, AI-02, AI-03 | Requires browser workflow and seeded user role switching | Owner or dentist opens `/ai/new`, requests a supported draft, opens detail, approves/rejects/discards, and confirms draft-only labels remain visible. |
| Assistant request-only access | AI-01, AI-03 | Role-specific UI and mutation behavior | Dental assistant can request a draft but cannot see or invoke approve/reject/discard controls. Direct review action attempts fail through DAL. |
| No AI visibility for excluded roles | AI-01 | Role-specific navigation and detail panels | Receptionist and billing admin do not see `/ai`, dashboard AI quick actions, patient AI panels, or disabled AI teasers. |
| No operational writeback | AI-02, AI-03 | Requires checking related records after review | Approving an artifact changes only artifact status/reviewer fields and does not change patient, appointment, treatment, billing, or communication records. |
| Audit redaction | AI-04 | Human inspection of stored audit rows | AI audit rows contain action/entity/status/type/correlation tokens only and no prompt text, output text, patient names, notes, billing data, provider payloads, or before/after snapshots. |
| Mock provider fallback | AI-01 | Environment-dependent behavior | With `OPENAI_API_KEY` unset, draft generation returns deterministic synthetic output while preserving RBAC, audit, and draft-only UX. |

## Deferred Test Coverage

Vitest and Playwright remain deferred by project direction. When test tooling is authorized, add coverage for:

- `AiArtifact` lifecycle transitions.
- Prompt minimization and forbidden-field exclusion.
- Same-clinic linked entity validation.
- Role visibility and direct-action authorization.
- Provider fallback behavior and safe error handling.
- End-to-end request/review/discard browser flows.

## Validation Sign-Off

- [x] All planned tasks have automated verify commands or explicit manual UAT.
- [x] Sampling continuity: no 3 consecutive tasks without automated verify.
- [x] Wave 0 static verifier requirement is captured.
- [x] No watch-mode flags.
- [x] Feedback latency target is under 60s.
- [x] `nyquist_compliant: true` set in frontmatter.

**Approval:** pending

