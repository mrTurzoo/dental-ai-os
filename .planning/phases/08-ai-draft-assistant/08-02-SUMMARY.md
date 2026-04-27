---
phase: 08-ai-draft-assistant
plan: "02"
subsystem: ai
tags: [ai, openai, server-actions, audit, rbac, prisma]

requires:
  - phase: 08-ai-draft-assistant
    provides: AiArtifact schema, lifecycle helpers, validation contracts, and synthetic seed artifacts from Plan 08-01
provides:
  - Server-only minimized AI draft context builder
  - Draft-only prompt templates with explicit safety boundaries
  - OpenAI Responses API provider adapter with deterministic mock fallback
  - Clinic-scoped AI artifact DAL for request, read, approve, reject, and discard flows
  - Thin audited AI Server Actions with redacted metadata
affects: [ai-draft-assistant, audit-log-experience, patient-crm, appointments, treatments, dashboard]

tech-stack:
  added: []
  patterns:
    - server-only AI provider adapter using direct fetch to the Responses API
    - deterministic mock-provider fallback when OPENAI_API_KEY is absent
    - AI Server Actions delegate authorization and mutation logic to the DAL
    - audit metadata whitelisting for AI artifact type and safe linked entity tokens

key-files:
  created:
    - src/lib/ai/context.ts
    - src/lib/ai/prompt-templates.ts
    - src/lib/ai/provider.ts
    - src/lib/ai/ai-artifacts.ts
    - src/app/ai/actions.ts
  modified:
    - src/lib/audit/audit-log.ts
    - .planning/ROADMAP.md

key-decisions:
  - "The live provider adapter uses the official Responses API through server-only fetch and sets store: false."
  - "The default live model is isolated inside provider.ts as gpt-5-mini, with OPENAI_MODEL available for server-side override."
  - "AI artifact approval updates only AiArtifact status, reviewer fields, reviewed timestamp, review decision token, and optionally artifact output text."
  - "Audit metadata permits artifactType plus safe linked entity ID tokens, while excluding prompts, outputs, provider payloads, snapshots, and source record content."

patterns-established:
  - "AI request flow: validate input, build minimized context, build bounded prompt, generate draft, persist sanitized artifact, emit token-only audit metadata."
  - "AI review flow: require ai.review, assert GENERATED status, update only AiArtifact, revalidate related paths, redirect with safe status notice."

requirements-completed: [AI-01, AI-02, AI-03, AI-04]

duration: 14 min
completed: 2026-04-27
---

# Phase 08 Plan 02: AI Request Service and Bounded Prompt Construction Summary

**Server-only AI draft generation with minimized clinic context, draft-only prompts, OpenAI/mock provider isolation, artifact review DAL, and redacted audit Server Actions**

## Performance

- **Duration:** 14 min
- **Started:** 2026-04-27T11:39:21Z
- **Completed:** 2026-04-27T11:52:27Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments

- Added a server-only context minimizer that validates optional patient, appointment, and treatment links through `clinicId` and emits only non-identifying category labels plus safe linked IDs.
- Added draft-only prompt templates that forbid diagnosis, treatment recommendations, medical certainty, billing advice, patient-facing sending, and automatic record updates.
- Added a server-only provider adapter that uses deterministic synthetic output without `OPENAI_API_KEY`, or calls `/v1/responses` with `store: false` when configured.
- Added AI artifact DAL functions for list, detail, draft request, approve, reject, and discard with `ai.request` and `ai.review` capability gates.
- Added thin AI Server Actions that write redacted `ai.generated`, `ai.approved`, `ai.rejected`, and `ai.discarded` audit events.

## Task Commits

Each task was committed atomically:

1. **Task 1: Build minimized AI context and prompt templates** - `7cb7d74` (feat)
2. **Task 2: Implement provider adapter and AI artifact DAL** - `d838950` (feat)
3. **Task 3: Add audited AI Server Actions** - `4707050` (feat)

**Plan metadata:** this commit (docs)

## Files Created/Modified

- `src/lib/ai/context.ts` - Builds same-clinic minimized AI draft context with safe category labels and linked IDs.
- `src/lib/ai/prompt-templates.ts` - Defines draft-only safety instructions and bounded prompts for approved artifact types.
- `src/lib/ai/provider.ts` - Provides server-only OpenAI Responses API generation and deterministic mock fallback.
- `src/lib/ai/ai-artifacts.ts` - Centralizes AI artifact reads, request generation, and review lifecycle mutations.
- `src/app/ai/actions.ts` - Adds thin request, approve, reject, and discard Server Actions with redacted audit logging.
- `src/lib/audit/audit-log.ts` - Extends audit metadata sanitization for AI artifact type and safe linked entity tokens.
- `.planning/ROADMAP.md` - Marks Plan 08-02 complete and updates Phase 8 progress to 2/4.

## Decisions Made

- Used direct `fetch` for the OpenAI Responses API instead of adding the OpenAI SDK, keeping provider code isolated and avoiding a new dependency.
- Used `gpt-5-mini` as the provider-layer default based on current official model documentation, while keeping `OPENAI_MODEL` as a server-only override.
- Stored provider request IDs only in mutation/audit metadata; model names, API keys, prompts, provider bodies, costs, token counts, and provider errors are not exposed to UI DTOs.
- Review mutations update only `AiArtifact`; no patient, appointment, treatment, billing, communication, dashboard, or audit-display record is modified by approval.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- The repo-local GSD SDK path was absent and `gsd-sdk` was not on PATH, so state/roadmap SDK handlers could not be used. ROADMAP was updated manually; STATE was not staged because it had pre-existing uncommitted orchestrator changes before this plan run.
- `.planning/STATE.md`, Phase 4 validation files, UI Pro Max cache files, and Phase 8 plan files were already dirty or untracked before this work. They were preserved and not staged into task commits.

## Verification

- `npm run lint` - pass after Task 1
- `npx tsc --noEmit --pretty false` - pass after Task 1
- `npm run lint` - pass after Task 2
- `npx tsc --noEmit --pretty false` - pass after Task 2
- `npm run lint` - pass after Task 3
- `npx tsc --noEmit --pretty false` - pass after Task 3
- `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false"` - pass
- `npm run build` - pass
- Plan acceptance `rg` checks - pass; no unsafe provider/action/writeback matches were found.

## Known Stubs

None. Stub-pattern scan findings were code comparisons and type checks, not placeholder UI or unwired data.

## Threat Flags

None. The new external-provider surface is the planned server-only OpenAI Responses API adapter in `src/lib/ai/provider.ts`.

## User Setup Required

None - live OpenAI configuration is optional. Without `OPENAI_API_KEY`, the provider uses deterministic synthetic draft output.

## Self-Check: PASSED

- Found all created files: `src/lib/ai/context.ts`, `src/lib/ai/prompt-templates.ts`, `src/lib/ai/provider.ts`, `src/lib/ai/ai-artifacts.ts`, and `src/app/ai/actions.ts`.
- Found modified files: `src/lib/audit/audit-log.ts` and `.planning/ROADMAP.md`.
- Found task commits `7cb7d74`, `d838950`, and `4707050`.
- No unexpected tracked file deletions were detected in task commits.

## Next Phase Readiness

Ready for Plan 08-03 to build `/ai` review UI, request/detail routes, and dashboard/contextual integrations on top of the server-only DAL and actions from this plan.

---
*Phase: 08-ai-draft-assistant*
*Completed: 2026-04-27*
