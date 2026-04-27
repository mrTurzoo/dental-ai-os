# Phase 9: Audit Log Experience - Context

**Gathered:** 2026-04-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 9 surfaces the audit trail already captured across sensitive modules through a clinic-scoped, read-only interface for authorized clinic owners. It must verify required audit coverage, preserve redacted audit metadata, and let the owner filter audit entries by actor, module/entity, action, entity ID, and date.

This phase satisfies `AUD-01` through `AUD-04`: patient, appointment, treatment, billing, and AI actions must have stored clinic-scoped audit events; audit summaries and metadata must remain minimal and redacted; authorized users can view and filter clinic-scoped audit logs; and the audit log surface is read-only. It does not add external SIEM integrations, compliance exports, event editing, event deletion, bulk export, retention policy tooling, webhook forwarding, or advanced analytics.

</domain>

<decisions>
## Implementation Decisions

### Audit Visibility Roles
- **D-01:** Keep Phase 9 audit log visibility clinic-owner only. This preserves the existing `audit.read` capability posture where `CLINIC_OWNER` has access through the full capability set.
- **D-02:** Do not widen `audit.read` to dentists, billing admins, receptionists, or dental assistants in Phase 9.
- **D-03:** Authorization must be enforced in the server-only audit query layer with `requireCapability("audit.read")`; UI hiding is not a security boundary.

### Event Scope And Coverage
- **D-04:** The default audit viewer scope should show required sensitive modules: `patient`, `appointment`, `treatment`, `billingRecord`, and `aiArtifact`.
- **D-05:** Staff membership and clinic settings audit events may be included behind an optional system/admin module filter because those events already exist and are useful to clinic owners, but they should not distract from the default required-module view.
- **D-06:** Phase 9 should inventory existing `writeAuditLog` call sites and backstop coverage gaps for required modules. If a required action is missing event capture, add action-time audit emission; do not attempt to reconstruct historical events.
- **D-07:** Preserve existing event action tokens where already shipped. Avoid broad renaming that would make accumulated history harder to interpret.

### Filtering Experience
- **D-08:** Add a compact `/audit` page with server-rendered GET query filters, matching the existing list-page pattern used by billing and AI.
- **D-09:** Required filters are actor, module/entity type, action, entity ID, and date range. Module/entity filtering should default to required sensitive modules and allow an explicit system/admin option for staff/settings events.
- **D-10:** Default ordering is newest first with a bounded result limit, preferably 100 rows. Do not impose a hidden date cutoff by default; if the owner needs older records, pagination or a larger future query workflow can be planned later.
- **D-11:** Actor filter options should come from current-clinic staff memberships. Labels may identify staff in the owner-only UI, but audit metadata itself must not store staff display names as event payload.
- **D-12:** Action filters may be generated from known event actions or distinct current-clinic audit actions, as long as filtering remains tenant-scoped and safe.

### Redacted Row And Detail Content
- **D-13:** The audit list row should show occurred time, module/entity label, action, redacted summary, actor label, entity ID or short entity reference, and a safe metadata indicator.
- **D-14:** Use a single read-only list surface with an inline safe-details disclosure or equivalent server-rendered detail region. A separate audit detail route is not required for MVP unless planning finds it simpler.
- **D-15:** Safe details may show whitelisted metadata tokens already allowed by `src/lib/audit/audit-log.ts`: changed field names, previous/new status, previous/new role, artifact type, safe linked IDs, request ID, workflow ID, and correlation ID.
- **D-16:** Never show raw form payloads, before/after snapshots, patient names copied into metadata, appointment reasons, treatment notes, billing line items, financial amounts, AI prompts, AI outputs, provider payloads, or arbitrary JSON blobs as audit details.
- **D-17:** Operational record links are allowed where routes exist and the owner has the matching read capability, but broken or unsupported links should degrade to plain entity IDs.

### Dashboard And Navigation
- **D-18:** Add an owner-visible quick action to `/audit` from the dashboard once the route exists.
- **D-19:** Update dashboard audit readiness from "foundation_ready" to "available" for roles with `audit.read` after the viewer ships.
- **D-20:** Keep audit UI compact, light, and operational: a dense filter band plus table/list results, not a compliance dashboard, chart page, or card-heavy analytics surface.

### Verification
- **D-21:** Phase 9 verification should include a deterministic static verifier, following the Phase 6 through Phase 8 pattern, to check required audit call coverage, owner-only RBAC, clinic-scoped queries, redaction boundaries, read-only UI, and absence of export/edit/delete behavior.
- **D-22:** Automated validation should run lint, Prisma validation, TypeScript check where available, and the Phase 9 static verifier. Runtime DB-backed audit smoke can remain manual unless project test tooling is introduced.

### the agent's Discretion
- Exact route/component breakdown inside `/audit`, as long as the MVP remains a read-only filtered list with safe details.
- Exact labels for module/action filters, as long as they map clearly to stored `entityType` and `action` values.
- Exact date input shape, as long as owners can filter by date range and results stay newest-first by default.
- Exact safe metadata presentation, as long as only whitelisted token-like metadata is displayed and arbitrary JSON is never dumped.

</decisions>

<specifics>
## Specific Ideas

- The audit viewer should feel like an owner investigation tool: plain, searchable, filterable, and trustworthy.
- The default view should focus on sensitive operational modules, while still letting owners opt into staff/settings events when investigating access or configuration changes.
- The useful MVP is not analytics. It is the ability to answer who acted, what changed, when it happened, which clinic it belonged to, and which record was affected without exposing sensitive content.

</specifics>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 9 goal, success criteria, and plan breakdown for Audit Log Experience.
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `AUD-01` through `AUD-04`.
- `.planning/PROJECT.md` - Active product constraints, build order, tenant boundary, privacy, audit, and AI decisions.
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases.
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic context, demo seed, and audit foundation decisions.
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, and minimal staff audit metadata decisions.
- `.planning/phases/04-patient-crm/04-CONTEXT.md` - Locked patient lifecycle and patient audit redaction rules.
- `.planning/phases/05-appointments/05-CONTEXT.md` - Locked appointment lifecycle and appointment audit redaction rules.
- `.planning/phases/06-treatments/06-CONTEXT.md` - Locked treatment workflow and treatment audit redaction rules.
- `.planning/phases/07-billing-operations/07-CONTEXT.md` - Locked billing sensitivity, restricted billing permissions, and billing audit redaction rules.
- `.planning/phases/08-ai-draft-assistant/08-CONTEXT.md` - Locked AI audit actions, AI redaction rules, and no-operational-writeback constraints.

### Product, Data, Security, And AI Docs
- `docs/PRD.md` - Audit log interface, filtering, clinic/role restrictions, and product auditability principles.
- `docs/MVP_SCOPE.md` - Audit log inclusion/exclusion boundaries and MVP exit condition.
- `docs/DATA_MODEL.md` - `AuditLog` clinic ownership, `audit.read` capability guidance, and audit query index guidance.
- `docs/SECURITY.md` - Required audit coverage, minimum fields, logging principles, redaction, tenant isolation, and release gate.
- `docs/AI_POLICY.md` - AI auditability and traceability constraints for AI-generated draft workflows.
- `AGENTS.md` - Documentation-first gate, required build order, UI/UX direction, and multi-tenant implementation rules.

### Existing Foundation Code
- `prisma/schema.prisma` - Current `AuditLog` model, clinic/actor relations, and indexes for `clinicId`, `occurredAt`, `actorMembershipId`, `entityType`, and `action`.
- `src/lib/audit/audit-log.ts` - Existing server-only audit writer, actor membership validation, and whitelisted metadata sanitizer.
- `src/lib/auth/capabilities.ts` - Existing `audit.read` capability and owner-only effective access.
- `src/lib/auth/require-capability.ts` - Shared capability guard to use for audit list/query services.
- `src/app/patients/actions.ts` - Patient audit event call sites and redacted metadata pattern.
- `src/app/appointments/actions.ts` - Appointment audit event call sites and redacted changed-field/status metadata pattern.
- `src/app/treatments/actions.ts` - Treatment audit event call sites and redacted metadata pattern.
- `src/app/billing/actions.ts` - Billing audit event call sites and financial redaction pattern.
- `src/app/ai/actions.ts` - AI generated/approved/rejected/discarded audit event pattern and prompt/output redaction.
- `src/app/billing/page.tsx` - Existing compact filter-and-table page pattern suitable for the audit list.
- `src/app/ai/page.tsx` - Existing compact status/type/actor filter page pattern suitable for the audit list.
- `src/lib/dashboard/dashboard-overview.ts` - Dashboard audit readiness and quick-action integration point.

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, DTO, and minimal return-value guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js authorization guidance for pages and Server Actions.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/audit/audit-log.ts`: Central server-only audit writer already validates actor membership belongs to the clinic and sanitizes metadata through an explicit whitelist.
- `src/lib/auth/capabilities.ts`: Defines `audit.read`; only clinic owners currently receive it because `CLINIC_OWNER` maps to all capabilities.
- `src/lib/auth/require-capability.ts`: Provides the correct guard for future `src/lib/audit` read/query helpers.
- `prisma/schema.prisma`: `AuditLog` already has `clinicId`, `actorMembershipId`, `entityType`, `entityId`, `action`, `summary`, `metadataJson`, and `occurredAt`, plus useful clinic-scoped indexes.
- `src/app/billing/page.tsx` and `src/app/ai/page.tsx`: Good local examples for dense GET-filtered list pages with responsive table/mobile card behavior.
- `scripts/verify-ai-static.mjs`, `scripts/verify-billing-static.mjs`, `scripts/verify-treatments-static.mjs`, and `scripts/verify-appointments-static.mjs`: Existing static verifier pattern to mirror for Phase 9.

### Established Patterns
- Data access stays server-only, DAL-oriented, and capability-checked rather than querying Prisma directly from presentation components.
- List pages use server-rendered search params, strict validation, bounded result sets, and compact healthcare SaaS styling.
- Sensitive actions write audit events at action time from Server Actions after domain mutations return minimal safe mutation results.
- Audit metadata is intentionally token-like and minimal. It is not a place for record snapshots, names, notes, financial values, prompts, or raw payloads.
- Dashboard quick actions and readiness items only link to working routes once a module route exists.

### Integration Points
- `src/lib/audit/audit-logs.ts`: Suggested home for read-only audit list/query helpers, filter option builders, DTO shaping, and `audit.read` enforcement.
- `src/lib/validations/audit.ts`: Suggested home for audit filter query schemas.
- `src/app/audit/page.tsx`: Suggested read-only filtered audit log page.
- `src/lib/dashboard/dashboard-overview.ts`: Add `/audit` quick action and mark audit readiness available after the route exists.
- `scripts/verify-audit-static.mjs`: Suggested static verifier for audit coverage, RBAC, redaction, and read-only UI constraints.
- `package.json`: Add the static audit verifier to an existing or new verification script only if consistent with existing script conventions.

</code_context>

<deferred>
## Deferred Ideas

- Export to CSV/PDF, external SIEM forwarding, webhook delivery, and compliance report generation - future compliance/admin phase.
- Audit event retention policy management, legal hold, event signing, tamper-evidence, or immutable append-only storage hardening - future production hardening.
- Role-scoped audit views for non-owner users - future phase only if product docs intentionally widen audit visibility.
- Audit analytics, charts, anomaly detection, and operational risk scoring - future analytics/security work, not MVP Phase 9.
- Editing, deleting, annotating, or suppressing audit events - out of scope and contrary to read-only audit visibility.

</deferred>

---

*Phase: 09-audit-log-experience*
*Context gathered: 2026-04-27*
