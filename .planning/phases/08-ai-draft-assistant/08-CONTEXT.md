# Phase 8: AI Draft Assistant - Context

**Gathered:** 2026-04-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 8 delivers safe, clinic-scoped AI draft assistance for authorized staff. The module must let permitted users request narrow operational drafts from minimized, synthetic, non-sensitive context; persist AI artifacts with sanitized provenance; and route every generated output through explicit human review before any operational use.

This phase satisfies `AI-01` through `AI-04`: AI requests use approved minimal context only, AI outputs are visibly draft-only, authorized reviewers can approve, reject, or discard artifacts with status tracking, and stored artifacts preserve sanitized provenance without raw sensitive payload retention. It does not add autonomous diagnosis, treatment planning, clinical decision support, prescription drafting, patient-facing automation, billing/collections suggestions, broad record summarization, or automatic writes back into patient, appointment, treatment, or billing records.

</domain>

<decisions>
## Implementation Decisions

### AI Capability Surface
- **D-01:** Preserve the Phase 2 capability posture for MVP AI: `CLINIC_OWNER` and `DENTIST` can request and review AI drafts; `DENTAL_ASSISTANT` can request drafts but cannot approve them; `RECEPTIONIST` and `BILLING_ADMIN` do not receive AI access in Phase 8 unless later documentation explicitly widens the capability map.
- **D-02:** Phase 8 should support only low-risk operational draft types: internal handoff summary, appointment or visit follow-up draft for staff review, structured visit/workflow summary, note cleanup or normalization, and checklist-style next-step draft.
- **D-03:** Do not include AI billing summaries, collection language, treatment recommendations, diagnosis support, prescription language, or broad patient-record summarization in Phase 8.
- **D-04:** AI draft requests may optionally link to same-clinic patient, appointment, and treatment context, but billing context should remain out of the first AI surface because financial access is narrower and more sensitive.

### Input Minimization And Prompt Safety
- **D-05:** Prompt construction must use bounded, structured, non-sensitive inputs assembled by server-only code. Do not send full patient profiles, raw free-text notes, billing line items, billing totals, appointment notes, treatment summaries, or unrestricted record dumps to the AI provider.
- **D-06:** Use synthetic/demo data only in development prompts, seeds, screenshots, fixtures, and validation artifacts. Do not introduce real patient-sensitive prompt examples.
- **D-07:** Store `inputSummary` as a human-readable sanitized description of the context category used, not as copied source content.
- **D-08:** Store `sanitizedPromptSnapshot` as a template/skeleton or redacted prompt representation suitable for traceability, never as the raw provider payload when it could contain sensitive text.
- **D-09:** Prompt templates must instruct the model to draft, summarize, reformat, or checklist operational content only, and must explicitly forbid diagnosis, treatment recommendations, medical certainty, or clinical sign-off language.

### Artifact Lifecycle And Review
- **D-10:** Add an `AiArtifact` clinic-owned model with explicit `clinicId`, optional links to patient/appointment/treatment, request and review membership IDs, artifact type, sanitized provenance fields, output text, status, review decision, and timestamps.
- **D-11:** Use a small MVP status lifecycle: `GENERATED`, `APPROVED`, `REJECTED`, and `DISCARDED`. If provider generation fails, surface the failure to the request flow without storing unsafe payloads; a stored `FAILED` status is the agent's discretion only if planning finds it necessary for safe traceability.
- **D-12:** Approval, rejection, and discard are review actions. They must be role-gated by `ai.review`, never inferred from `ai.request`.
- **D-13:** AI output must never auto-apply to patient, appointment, treatment, billing, or communication records in Phase 8. Approval marks the artifact reviewed; it does not write the draft into another operational record.
- **D-14:** Review UI may allow a reviewer to edit the draft text before approval, but the approved artifact must remain clearly marked as AI-assisted and human-reviewed rather than source-of-truth clinical content.

### UI And Workflow Shape
- **D-15:** Add a compact `/ai` review workspace with a list of AI artifacts, status filters, request metadata, and clear draft-only labels. It should follow the existing light, dense healthcare SaaS style and avoid a chatbot or marketing-style assistant UI.
- **D-16:** Add a dedicated artifact detail/review page where authorized reviewers can inspect sanitized provenance, read the generated draft, edit if supported, approve, reject, or discard.
- **D-17:** Add request entry points only where they fit existing operational context: a main AI request page and contextual affordances from patient, appointment, and treatment detail pages when the actor has `ai.request`.
- **D-18:** Patient detail should replace the Phase 4 AI readiness panel with real AI artifact context only for roles with `ai.request` or `ai.review`; roles without AI capabilities should not see disabled AI teasers.
- **D-19:** Dashboard AI readiness should become available only for roles with `ai.request` or `ai.review`, with quick actions linking only to working Phase 8 routes.
- **D-20:** Every AI output surface must prominently include draft-only review language equivalent to "AI-generated draft for staff review only" and "Requires human review and approval before operational use."

### Provider And Operational Safety
- **D-21:** Implement AI provider access behind a server-only adapter in `src/lib/ai/` so prompt construction, provider calls, and future provider/model changes do not leak into UI or Server Action files.
- **D-22:** Use the OpenAI API only from server-side code and read provider configuration from environment variables inside the AI DAL/provider layer. Do not expose API keys, model names, raw prompts, or provider responses to client components beyond the safe artifact DTO.
- **D-23:** Local development should remain usable without real patient data or mandatory live provider calls. A deterministic demo/mock draft path is acceptable when provider configuration is absent, as long as it is clearly synthetic and does not weaken production safety checks.
- **D-24:** Provider errors must fail closed with safe user-facing messages. Do not log raw prompts, raw outputs, patient-sensitive inputs, or provider payload bodies.

### Audit And Verification
- **D-25:** AI request generation, approval, rejection, and discard actions must emit clinic-scoped audit events at action time.
- **D-26:** AI audit metadata must remain minimal and redacted: changed field names, previous/new status tokens, artifact type, request ID/workflow ID/correlation ID, and safe linked entity IDs only. Do not store prompt text, output text, patient names, appointment reasons, treatment notes, billing data, or full before/after snapshots in audit metadata.
- **D-27:** Phase 8 validation should include static checks for forbidden AI scope markers, audit redaction, capability gating, server-only provider boundaries, prompt minimization, and no automatic writes to operational records.

### the agent's Discretion
- Exact enum names and field names, as long as `AiArtifact` is clinic-owned, status-tracked, reviewable, and aligned with the existing Prisma style.
- Exact prompt template wording, as long as it preserves operational drafting, minimization, and non-diagnostic constraints.
- Exact mock-provider implementation details for local development, as long as live provider calls remain server-only and opt-in through environment configuration.
- Exact route/component breakdown, as long as `/ai` includes a compact review workspace, detail/review flow, and no chatbot/autonomous-care framing.
- Exact validation lengths for draft inputs and outputs, as long as fields are bounded and sensitive source text is not copied into prompts, logs, or audit metadata.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 8 goal, success criteria, and plan breakdown for AI Draft Assistant.
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `AI-01` through `AI-04`.
- `.planning/PROJECT.md` - Active product constraints, build order, tenant boundary, privacy, and AI draft-only decision.
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases.
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic context, demo seed, and audit foundation decisions.
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, and narrower AI review decisions.
- `.planning/phases/03-operational-dashboard/03-CONTEXT.md` - Locked dashboard decisions about honest real data, readiness panels, and working-route-only navigation.
- `.planning/phases/04-patient-crm/04-CONTEXT.md` - Locked patient lifecycle, archive behavior, patient detail linkage expectations, and patient audit redaction rules.
- `.planning/phases/05-appointments/05-CONTEXT.md` - Locked appointment lifecycle, appointment detail pattern, appointment/patient linkage behavior, and appointment audit redaction rules.
- `.planning/phases/06-treatments/06-CONTEXT.md` - Locked treatment workflow, human-authored draft note language, terminal handling, and treatment audit redaction rules.
- `.planning/phases/07-billing-operations/07-CONTEXT.md` - Locked billing sensitivity, restricted billing permissions, source linkage, and billing audit redaction rules.

### Product, Data, Security, And AI Docs
- `docs/PRD.md` - AI-assisted drafting workflow, human review, approval logging, and MVP AI Assistant feature intent.
- `docs/MVP_SCOPE.md` - AI Assistant inclusion/exclusion boundaries and module acceptance criteria.
- `docs/DATA_MODEL.md` - `AiArtifact` model guidance, AI relationships, status flow, RBAC capabilities, and audit event structure.
- `docs/SECURITY.md` - AI review access restrictions, prompt/logging prohibitions, audit requirements, and demo-data policy.
- `docs/AI_POLICY.md` - Authoritative AI safety policy for allowed/disallowed features, human review, prompt minimization, output disclaimers, and artifact traceability.
- `AGENTS.md` - Documentation-first gate, required module order, OpenAI API stack direction, UI/UX direction, and multi-tenant implementation rules.

### Existing Foundation Code
- `prisma/schema.prisma` - Current schema with `Clinic`, `Patient`, `Appointment`, `Treatment`, `BillingRecord`, `StaffMembership`, and `AuditLog` that Phase 8 must extend with `AiArtifact`.
- `prisma/seed.ts` - Current synthetic seed pattern that Phase 8 should extend with demo-only AI artifacts if seeding is useful.
- `src/lib/auth/current-clinic.ts` - Existing `ACTIVE` membership-backed clinic context resolution.
- `src/lib/auth/capabilities.ts` - Existing `ai.request` and `ai.review` capability definitions and role mapping.
- `src/lib/auth/require-capability.ts` - Shared capability guard for AI DAL functions and review mutations.
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and metadata whitelist that Phase 8 may need to extend only with safe AI tokens.
- `src/lib/patients/patients.ts` - Existing server-only patient DAL pattern for clinic-scoped validation and DTO shaping.
- `src/lib/appointments/appointments.ts` - Existing same-clinic appointment validation and linked patient-history patterns.
- `src/lib/treatments/treatments.ts` - Existing same-clinic treatment validation, terminal-state handling, linked panels, and mutation result patterns.
- `src/app/patients/[id]/page.tsx` - Current patient AI readiness panel that Phase 8 should replace with real permission-aware AI context.
- `src/lib/dashboard/dashboard-overview.ts` - Current AI readiness and quick-action contracts that should reflect AI availability after implementation.

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, DTO, Server Action validation, and minimal return-value guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js authorization guidance for page, Server Action, and route access checks.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/auth/capabilities.ts`: Already defines `ai.request` and `ai.review`; owners have all capabilities, dentists can request and review AI, dental assistants can request AI, and receptionists/billing admins currently have no AI capabilities.
- `src/lib/auth/require-capability.ts`: Provides the shared server-only guard AI list/detail/request/review DAL functions should use.
- `src/lib/audit/audit-log.ts`: Provides a clinic-scoped audit writer with whitelisted metadata. AI audit events must reuse and carefully extend this minimal pattern if needed.
- `src/lib/patients/patients.ts`, `src/lib/appointments/appointments.ts`, and `src/lib/treatments/treatments.ts`: Demonstrate current same-clinic validation, minimal DTOs, and linked-context patterns that AI request context should mirror.
- `src/app/billing/actions.ts` and `src/app/treatments/actions.ts`: Demonstrate the existing thin Server Action style with validation, DAL mutation, audit write, path revalidation, and redirect notices.
- `src/app/patients/[id]/page.tsx`: Contains the current AI readiness panel on patient detail and existing patterns for permission-aware linked operational panels.
- `src/lib/dashboard/dashboard-overview.ts`: Already models AI as a dashboard module with readiness filtered by `ai.request` or `ai.review`.

### Established Patterns
- Data access stays server-only, DAL-oriented, and capability-checked rather than querying Prisma or calling providers directly from presentation components.
- Mutations validate input at the boundary with strict Zod schemas and return minimal safe mutation results for audit orchestration.
- Audit logs store action/entity IDs, safe summaries, changed field names, and status tokens only. AI audit events must not log prompts, output text, patient names, notes, billing data, or provider payloads.
- UI is currently server-rendered, light healthcare SaaS, compact, responsive, and operational. Phase 8 should continue that style and avoid a chat-first or autonomous assistant feel.
- Dashboard quick actions and readiness items only link to working routes once a module's routes and model exist.

### Integration Points
- `prisma/schema.prisma`: Add `AiArtifact`, `AiArtifactStatus`, and `AiArtifactType` or equivalent enums, relations to clinic/requester/reviewer/patient/appointment/treatment, and clinic-scoped indexes for status, type, requester, reviewer, and updated/created dates.
- `prisma/seed.ts`: Optionally add clearly synthetic AI artifacts scoped to demo clinic, demo patient, appointment, and treatment records.
- `src/lib/ai/`: Suggested home for AI artifact DAL/query/mutation services, prompt builders, provider adapter, and safe DTO mappers.
- `src/lib/validations/ai.ts`: Suggested home for strict AI request and review schemas.
- `src/app/ai/page.tsx`: Compact AI artifact/review queue.
- `src/app/ai/new/page.tsx`: Dedicated AI request route with bounded supported draft types and optional context selectors.
- `src/app/ai/[id]/page.tsx`: Dedicated artifact detail/review route.
- `src/app/ai/actions.ts`: Thin AI Server Actions that call DAL/services, write audit events, revalidate paths, and redirect.
- `src/app/patients/[id]/page.tsx`: Replace AI readiness copy with real AI artifact panel and request affordance when permitted.
- `src/app/appointments/[id]/page.tsx`: Add contextual AI request affordance when permitted and policy-safe.
- `src/app/treatments/[id]/page.tsx`: Add contextual AI request affordance when permitted and policy-safe.
- `src/lib/dashboard/dashboard-overview.ts`: Update AI readiness and quick actions after the module ships.

</code_context>

<specifics>
## Specific Ideas

- The AI assistant should feel like a controlled review queue and draft generator, not a freeform chatbot.
- The first useful drafts should be operational: handoff summaries, follow-up text for staff review, visit/workflow summaries, note cleanup, and checklist drafts.
- AI approval means "reviewed by an authorized human" only; it must not imply clinical truth, diagnosis, treatment approval, or automatic application to another record.
- Billing data is intentionally excluded from the first AI context surface because billing permissions and financial content are more sensitive than general operational context.
- Local development can use a deterministic synthetic draft path so the module remains testable without live provider calls or real patient data.

</specifics>

<deferred>
## Deferred Ideas

- Receptionist AI request access for front-desk communication drafting - future phase only if docs intentionally widen the `ai.request` capability.
- AI billing summaries, collection drafts, financial suggestions, or billing-context prompts - future phase only after explicit security and product review.
- Automatic insertion of approved AI text into patient, appointment, treatment, billing, or communication records - deferred; Phase 8 approval only updates the AI artifact.
- Patient-facing AI automation, direct message sending, SMS/email delivery, or portal workflows - out of MVP staff-first scope.
- Autonomous diagnosis, treatment planning, prescription drafting, clinical decision support, or medically authoritative AI behavior - prohibited by policy.
- Broad unstructured record summarization and raw note ingestion - deferred unless a later policy update explicitly authorizes safe minimization rules.

</deferred>

---

*Phase: 08-ai-draft-assistant*
*Context gathered: 2026-04-27*
