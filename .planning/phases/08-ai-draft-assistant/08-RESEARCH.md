# Phase 8: AI Draft Assistant - Research

**Researched:** 2026-04-27
**Status:** Complete

## RESEARCH COMPLETE

## Executive Summary

Phase 8 should be implemented as a controlled AI artifact workflow, not a chat surface. The safest plan is to add a tenant-owned `AiArtifact` model, a server-only AI domain layer, a bounded provider adapter with deterministic mock fallback, thin Server Actions, and a compact review workspace. The implementation should reuse the existing clinic context, capability guards, redacted audit writer, validation style, and static verifier pattern from earlier phases.

The critical design constraint is that AI approval updates only the artifact lifecycle. It must not write AI output into patient, appointment, treatment, billing, or communication records. Billing context should stay out of Phase 8 prompts because Phase 7 intentionally narrowed billing visibility.

## Current Codebase Findings

### Existing Assets To Reuse

- `src/lib/auth/capabilities.ts` already defines `ai.request` and `ai.review`. The current role map matches Phase 8 decisions: clinic owners and dentists can request/review, dental assistants can request, receptionists and billing admins have no AI access.
- `src/lib/auth/require-capability.ts` provides the correct server-only guard and generic authorization error pattern for AI read, request, and review functions.
- `src/lib/auth/current-clinic.ts` resolves active membership-backed clinic context and should remain the source of tenant identity.
- `src/lib/audit/audit-log.ts` writes clinic-scoped audit records and currently whitelists changed fields, role/status tokens, and correlation/request/workflow IDs. AI can reuse this by extending only safe metadata tokens such as artifact type if needed.
- `src/lib/patients/patients.ts`, `src/lib/appointments/appointments.ts`, `src/lib/treatments/treatments.ts`, and `src/lib/billing/billing.ts` demonstrate the DAL pattern: `import "server-only"`, capability check first, `clinicId` filters, same-clinic validation, DTO shaping, and minimal mutation results for audit.
- `src/app/*/actions.ts` files keep Server Actions thin: parse form input, call DAL, write audit events, revalidate paths, and redirect with safe status query parameters.
- `scripts/verify-treatments-static.mjs`, `scripts/verify-appointments-static.mjs`, and `scripts/verify-billing-static.mjs` provide the project pattern for deterministic static validation while Vitest and Playwright remain deferred.

### Existing Integration Points

- `prisma/schema.prisma`: add `AiArtifactStatus`, `AiArtifactType`, and `AiArtifact` with explicit `clinicId`, requester/reviewer membership relations, optional patient/appointment/treatment links, sanitized provenance fields, output text, status, review decision, timestamps, and tenant/status indexes.
- `prisma/seed.ts`: optionally seed synthetic generated/reviewed artifacts after patient, appointment, and treatment seed data exist. Do not seed billing-linked AI artifacts.
- `src/lib/validations/ai.ts`: add strict request, filter, and review schemas.
- `src/lib/ai/`: add artifact DAL, context minimizer, prompt builder, provider adapter, mock provider, lifecycle helpers, and DTO mappers.
- `src/app/ai/page.tsx`, `src/app/ai/new/page.tsx`, `src/app/ai/[id]/page.tsx`, `src/app/ai/actions.ts`: add review workspace, request form, artifact detail/review flow, and mutations.
- `src/app/patients/[id]/page.tsx`, `src/app/appointments/[id]/page.tsx`, `src/app/treatments/[id]/page.tsx`: add permission-aware contextual request affordances and artifact panels. Hide AI entirely from roles without `ai.request` or `ai.review`.
- `src/lib/dashboard/dashboard-overview.ts`: change AI readiness from `not_started` to `available` for AI-capable roles and add `/ai` and `/ai/new` quick actions only after routes exist.

## OpenAI API Research

Official OpenAI docs checked on 2026-04-27:

- Text generation docs recommend the Responses API for new text generation apps and especially for reasoning models: `https://developers.openai.com/api/docs/guides/text`
- Latest model guidance currently identifies GPT-5.5 guidance and recommends using the Responses API for reasoning/tool workflows, tuning reasoning effort, using concise verbosity where useful, and benchmarking model choices: `https://developers.openai.com/api/docs/guides/latest-model`
- Data controls docs state API inputs/outputs are not used for training by default, but abuse monitoring logs may retain customer content unless eligible retention controls are configured: `https://developers.openai.com/api/docs/guides/your-data`

### Provider Implications For Phase 8

- Use a server-only OpenAI adapter. UI, Client Components, and generic Server Actions must not import the OpenAI SDK or access `process.env.OPENAI_API_KEY`.
- Prefer the Responses API for live generation. Keep the provider behind an internal interface so a later model or SDK change is isolated.
- Read `OPENAI_API_KEY` and optional `OPENAI_MODEL` from environment variables inside the provider layer. Do not add `NEXT_PUBLIC_` provider variables.
- Keep local development usable without a key by returning deterministic synthetic draft text from a mock provider.
- For production consistency, plans should require a configurable model and recommend a pinned production model snapshot when available. Do not hardwire model strings into UI.
- Use bounded instructions plus structured input. Stable safety instructions should be separate from dynamic context, and dynamic context should be minimized and assembled by server code.
- Set `store: false` for provider calls if supported by the selected SDK/API shape. This is not a substitute for minimization, because platform abuse monitoring or retention controls may still apply depending on account configuration.
- Do not use hosted tools, file search, web search, vector stores, browser tools, or patient record retrieval in Phase 8. This phase is text-only draft generation from application-assembled safe context.

## Recommended Technical Approach

### Data Model

Add:

- `enum AiArtifactStatus { GENERATED APPROVED REJECTED DISCARDED }`
- `enum AiArtifactType { INTERNAL_HANDOFF FOLLOW_UP_DRAFT VISIT_SUMMARY NOTE_CLEANUP NEXT_STEP_CHECKLIST }`
- `model AiArtifact` with:
  - `id String @id @default(cuid())`
  - `clinicId String`
  - `patientId String?`
  - `appointmentId String?`
  - `treatmentId String?`
  - `requestedByMembershipId String`
  - `reviewedByMembershipId String?`
  - `artifactType AiArtifactType`
  - `inputSummary String`
  - `sanitizedPromptSnapshot String`
  - `outputText String`
  - `status AiArtifactStatus @default(GENERATED)`
  - `reviewDecision String?`
  - `reviewedAt DateTime?`
  - `createdAt DateTime @default(now())`
  - `updatedAt DateTime @updatedAt`

Relations should point to `Clinic`, `Patient`, `Appointment`, `Treatment`, and `StaffMembership` with explicit relation names for requester and reviewer. Add indexes for `clinicId`, `clinicId/status/updatedAt`, `clinicId/artifactType/updatedAt`, requester, reviewer, and optional linked entities. Add reverse relations on the linked models.

Do not add a prompt table, vector store, tool-call table, chat session table, billing AI linkage, or automatic output application fields.

### Domain Layer

Recommended modules:

- `src/lib/ai/lifecycle.ts`: status helpers and review transition rules.
- `src/lib/ai/prompt-templates.ts`: stable safety instructions and type-specific prompt skeletons.
- `src/lib/ai/context.ts`: same-clinic validation and sanitized context assembly for optional patient/appointment/treatment links.
- `src/lib/ai/provider.ts`: provider interface, OpenAI Responses implementation, mock implementation, and safe provider result type.
- `src/lib/ai/ai-artifacts.ts`: list/detail/request/review/discard DAL functions and DTOs.
- `src/lib/validations/ai.ts`: strict Zod schemas for filters, request form, and review actions.

DAL rules:

- `listAiArtifacts` and `getAiArtifactDetail` require `ai.request` or `ai.review`. Review queues can prioritize `ai.review`, but requesters should be able to see their own generated artifacts if allowed by product scope.
- `requestAiDraft` requires `ai.request`, validates linked entities with `clinicId`, constructs only sanitized context, calls provider/mock, stores one `AiArtifact`, and returns minimal audit metadata.
- `approveAiArtifact`, `rejectAiArtifact`, and `discardAiArtifact` require `ai.review`, validate current status, update only the artifact, and return status tokens for audit.
- If editable approval is implemented, keep edited approved text inside `AiArtifact.outputText` or a clearly named reviewed output field, while preserving draft/review labels. Do not write to operational records.

### Prompt And Context Minimization

Safe context fields should be categorical and bounded:

- Artifact type and requested draft purpose.
- Optional linked IDs for traceability.
- Patient context as non-identifying labels only, such as "active demo patient", not names, DOB, address, phone, email, free-text notes, or identifiers beyond internal IDs stored separately.
- Appointment context as status/date category and structured visit category only, not appointment notes or raw reason text if it could contain sensitive content.
- Treatment context as workflow status/title category only; do not include `summary` or `draftNotes` raw text.
- No billing context in Phase 8.

The prompt should explicitly forbid diagnosis, treatment recommendations, prescription language, clinical sign-off, medical certainty, billing or collection advice, patient-facing sending, and direct record updates.

### UI Approach

Planning should wait for `08-UI-SPEC.md`, but likely UI shape:

- `/ai`: dense review workspace with status/type filters, artifact rows, linked context badges, requester/reviewer metadata, and draft-only language.
- `/ai/new`: request form with supported draft type selector, optional patient/appointment/treatment selectors, safe context preview, and prominent draft-only warning.
- `/ai/[id]`: artifact detail with sanitized provenance, generated draft, review status, reviewer controls for approve/reject/discard, and explicit note that approval does not apply text anywhere else.
- Contextual panels on patient/appointment/treatment details only for AI-capable roles. Roles without AI capability should see no disabled teaser.
- Dashboard AI quick actions only for `ai.request` or `ai.review`.

### Audit Strategy

Required audit actions:

- `ai.generated`
- `ai.approved`
- `ai.rejected`
- `ai.discarded`

Safe audit metadata:

- `changedFields`
- `previousStatus`
- `newStatus`
- `artifactType`
- `requestId`
- `workflowId`
- `correlationId`
- safe linked entity IDs

Forbidden audit metadata:

- prompt text
- output text
- patient names
- appointment reasons
- treatment notes
- billing fields
- provider payloads
- before/after snapshots

## Threat Model

| Threat | Severity | Mitigation |
|--------|----------|------------|
| Cross-clinic AI artifact access | HIGH | Every query/mutation filters by `clinicId`; linked patient/appointment/treatment validation includes same clinic. |
| Unauthorized approval by request-only role | HIGH | Review actions require `ai.review` in DAL, not just hidden UI controls. |
| Prompt leakage of sensitive data | HIGH | Server-only context minimizer excludes raw profiles, notes, billing, and record dumps; static verifier checks forbidden fields. |
| Raw prompt/output in audit logs | HIGH | Audit metadata remains whitelist-only; actions pass status/type tokens only. |
| Provider key exposure | HIGH | OpenAI calls live only in `src/lib/ai/provider.ts` with `server-only`; no `NEXT_PUBLIC_` provider env vars. |
| AI output treated as clinical truth | HIGH | UI labels every output draft-only; prompt forbids clinical advice; approval updates artifact only. |
| Automatic writeback to operational records | HIGH | Phase 8 excludes writes to patient/appointment/treatment/billing records from AI approval. Static verifier checks for apply/writeback markers. |
| Billing data sent to AI | HIGH | Billing context excluded from schema, DAL context builders, forms, and prompts. |
| Provider outage blocks local workflows | MEDIUM | Deterministic mock provider path when live provider config is absent. |
| Excessive model cost/latency | MEDIUM | Bounded input, max output lengths, no tools, configurable model, mock fallback for local development. |

## Validation Architecture

Phase 8 should use deterministic static validation plus existing framework gates because Vitest and Playwright remain deferred.

### Automated Gate

Run:

`cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-ai-static.mjs"`

### Static Verifier Requirements

Create `scripts/verify-ai-static.mjs` using only Node built-ins. It should read:

- `prisma/schema.prisma`
- `prisma/seed.ts`
- `src/lib/auth/capabilities.ts`
- `src/lib/audit/audit-log.ts`
- `src/lib/ai/lifecycle.ts`
- `src/lib/ai/prompt-templates.ts`
- `src/lib/ai/context.ts`
- `src/lib/ai/provider.ts`
- `src/lib/ai/ai-artifacts.ts`
- `src/lib/validations/ai.ts`
- `src/app/ai/actions.ts`
- `src/app/ai/page.tsx`
- `src/app/ai/new/page.tsx`
- `src/app/ai/[id]/page.tsx`
- `src/app/patients/[id]/page.tsx`
- `src/app/appointments/[id]/page.tsx`
- `src/app/treatments/[id]/page.tsx`
- `src/lib/dashboard/dashboard-overview.ts`

Required checks:

- `enum AiArtifactStatus`, `enum AiArtifactType`, `model AiArtifact`.
- Explicit `clinicId`, requester/reviewer membership IDs, optional patient/appointment/treatment IDs, sanitized provenance fields, output text, status, and reviewed timestamp.
- `requireCapability("ai.request")` and `requireCapability("ai.review")`.
- Server-only AI modules import `server-only`.
- Prompt templates include draft-only, human review, no diagnosis, no treatment recommendations, no medical certainty, no billing advice, and no automatic record updates.
- Provider reads `OPENAI_API_KEY` server-side and has deterministic mock fallback.
- AI audit action strings and safe status metadata are present.
- UI routes `/ai`, `/ai/new`, `/ai/[id]` contain draft-only review language.
- Dashboard and detail pages expose AI only through `ai.request` or `ai.review`.

Forbidden checks:

- Raw sensitive fields in prompt/context modules: `firstName`, `lastName`, `dateOfBirth`, `phone`, `email`, `addressLine`, `notes`, `draftNotes`, `summary`, `reason`, `lineItems`, `totalAmount`, `amountPaid`, `balanceDue`.
- Client-side provider usage: `OPENAI_API_KEY`, `new OpenAI`, or provider calls in `src/app/**` or Client Components.
- Automatic writeback markers: `applyAi`, `applyToPatient`, `updatePatient`, `updateAppointment`, `updateTreatment`, `createBilling`, `sendMessage`, `sendEmail`, `sendSms`.
- Forbidden AI scope markers: `diagnosis`, `treatment recommendation`, `prescription`, `clinical decision`, `collection draft`, `billing summary`, `claim`, `insurance`.
- Audit leakage markers in actions: `prompt:`, `outputText:`, `patientName`, `before:`, `after:`, provider payload bodies.

### Manual UAT

Manual smoke should verify:

1. Owner or dentist can request a supported draft and sees a generated artifact marked draft-only.
2. Dental assistant can request a draft but cannot approve/reject/discard.
3. Dentist or owner can approve, reject, and discard generated artifacts; approval does not update any patient, appointment, treatment, or billing record.
4. Receptionist and billing admin do not see `/ai`, AI dashboard items, patient AI panels, or disabled AI teasers.
5. Audit events contain only action/entity/status/type/correlation tokens and no prompts, outputs, patient names, notes, billing data, or snapshots.
6. Running without `OPENAI_API_KEY` uses deterministic synthetic output and does not weaken RBAC or audit behavior.

## Suggested Plan Breakdown

Use the roadmap's four-plan shape:

1. `08-01`: AI schema, lifecycle, validation contracts, mock seed data, and schema push.
2. `08-02`: Server-only AI DAL, prompt minimizer, provider adapter, mock fallback, and audited request action.
3. `08-03`: `/ai` workspace, request/detail/review UI, dashboard and contextual operational integrations.
4. `08-04`: Static verifier, validation evidence, manual UAT instructions, and forbidden-scope checks.

## Open Questions And Blockers

- `08-UI-SPEC.md` is missing. The plan-phase workflow should stop at the UI design contract gate before generating executable plans for this frontend phase.
- `08-AI-SPEC.md` is also missing. The workflow treats this as non-blocking, but a formal AI design contract would further improve provider/model/eval decisions before implementation.
- `gsd-sdk` was not available on PATH in this shell, so this research was produced inline rather than through the normal `gsd-phase-researcher` agent.

