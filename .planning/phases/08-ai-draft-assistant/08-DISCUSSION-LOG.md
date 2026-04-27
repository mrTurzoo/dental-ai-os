# Phase 8: AI Draft Assistant - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-27
**Phase:** 08-AI Draft Assistant
**Mode:** discuss fallback in non-interactive Codex Default mode
**Areas discussed:** AI capability surface, input minimization and prompt safety, artifact lifecycle and review, UI and workflow shape, provider and operational safety, audit and verification

---

## Workflow Fallback Note

The GSD discuss workflow normally asks the user to select gray areas and answer follow-up questions. This session does not have the interactive `request_user_input` tool available, so the workflow fallback was used: gray areas were identified from prior context and codebase evidence, conservative recommended defaults were selected, and those selections are recorded here for review.

## AI Capability Surface

| Option | Description | Selected |
|--------|-------------|----------|
| Preserve existing AI role map | Keep `CLINIC_OWNER` and `DENTIST` as request/review roles, `DENTAL_ASSISTANT` as request-only, and no AI access for receptionist or billing admin. Matches Phase 2 capability decisions. | yes |
| Widen `ai.request` to receptionist | Better for front-desk communication drafts, but changes locked RBAC posture and needs explicit product/security approval. | |
| Add billing-admin AI | Could support billing copy later, but conflicts with Phase 7 sensitivity and Phase 8 safe-first scope. | |

**Selected default:** Preserve existing AI role map.
**Notes:** Conservative default because prior contexts intentionally kept AI review narrower than patient access and billing access isolated.

## Input Minimization And Prompt Safety

| Option | Description | Selected |
|--------|-------------|----------|
| Structured sanitized context only | Use bounded non-sensitive fields assembled server-side; store only sanitized summaries/snapshots. | yes |
| Allow raw operational notes | More convenient but violates AI policy and logging/prompt minimization constraints. | |
| Allow full patient/treatment/billing context | Richer drafts but too broad and unsafe for Phase 8. | |

**Selected default:** Structured sanitized context only.
**Notes:** This aligns with `docs/AI_POLICY.md`, `docs/SECURITY.md`, and the existing redacted audit patterns.

## Artifact Lifecycle And Review

| Option | Description | Selected |
|--------|-------------|----------|
| Generated/approved/rejected/discarded lifecycle | Small review-oriented status model that satisfies AI-02 and AI-03 without overbuilding queues. | yes |
| Requested/generated/approved/rejected/discarded | More granular but may store pre-generation artifacts that add complexity before needed. | |
| Add correction/reopen/apply states | More workflow depth, but risks implying operational application and belongs later. | |

**Selected default:** `GENERATED`, `APPROVED`, `REJECTED`, and `DISCARDED`, with failed provider handling kept safe and planner discretion on a stored `FAILED` state.
**Notes:** Approval updates the artifact only; it does not auto-write into operational records.

## UI And Workflow Shape

| Option | Description | Selected |
|--------|-------------|----------|
| Compact review workspace plus contextual requests | Add `/ai`, `/ai/new`, `/ai/[id]`, and permission-aware request affordances from patient/appointment/treatment detail pages. | yes |
| Chatbot-style assistant | Familiar AI pattern, but wrong product signal for a privacy-first healthcare operations workflow. | |
| Contextual panels only | Lower surface area but weaker review queue and status tracking for human approval. | |

**Selected default:** Compact review workspace plus contextual requests.
**Notes:** Matches existing dense operational UI patterns and avoids autonomous assistant framing.

## Provider And Operational Safety

| Option | Description | Selected |
|--------|-------------|----------|
| Server-only provider adapter with mock fallback | Keeps provider details and secrets out of UI, supports local demo operation without live provider calls, and preserves OpenAI integration direction. | yes |
| Direct provider call from Server Action | Simpler but mixes provider, prompt, validation, and route logic. | |
| Require live provider calls in development | More realistic, but hurts demo-only/local validation and risks accidental prompt leakage. | |

**Selected default:** Server-only provider adapter with deterministic mock/demo fallback when provider configuration is absent.
**Notes:** Do not lock a model in context; researcher/planner should verify current OpenAI API usage during implementation.

## Audit And Verification

| Option | Description | Selected |
|--------|-------------|----------|
| Redacted AI audit events plus static safety verifier | Reuse existing audit infrastructure and add targeted checks for prompt/log/audit/provider boundaries. | yes |
| Store prompt/output in audit metadata | Easier investigation, but violates redaction and prompt-safety rules. | |
| Delay AI audit until Phase 9 | Conflicts with Phase 8 and global audit requirements. | |

**Selected default:** Redacted AI audit events plus static safety verifier.
**Notes:** AI request, approval, rejection, and discard actions must emit audit events at action time.

## the agent's Discretion

- Exact enum and Prisma relation names.
- Exact prompt template wording within the documented safety constraints.
- Exact deterministic mock-provider implementation.
- Exact route/component split inside the approved `/ai` workflow.
- Exact static verifier implementation details.

## Deferred Ideas

- Receptionist AI request access.
- Billing-related AI drafts.
- Automatic application of approved AI output into operational records.
- Patient-facing AI automation or communication sending.
- Autonomous clinical behavior, diagnosis, treatment planning, prescriptions, or broad record summarization.
