# Phase 6: Treatments - Context

**Gathered:** 2026-04-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 6 delivers clinic-scoped treatment records and operational treatment status tracking for authorized clinical staff. Treatments must link to an active same-clinic patient, may link to an appointment when relevant, may assign clinical staff, and may hold short human-authored draft operational notes.

This phase satisfies `TRT-01` through `TRT-04`: treatment creation, optional appointment and assigned staff linkage, valid workflow states, and draft operational notes that do not imply autonomous clinical advice. It does not add autonomous treatment planning, diagnosis, imaging, odontogram charting, specialty clinical charting, billing record creation, AI-generated treatment content, or audit log viewing.

</domain>

<decisions>
## Implementation Decisions

### Treatment Workflow States
- **D-01:** Use a small MVP `TreatmentStatus` enum: `PLANNED`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`.
- **D-02:** Default new treatments to `PLANNED`. Allow `PLANNED -> IN_PROGRESS`, `PLANNED -> COMPLETED`, `PLANNED -> CANCELLED`, `IN_PROGRESS -> COMPLETED`, and `IN_PROGRESS -> CANCELLED`.
- **D-03:** Treat `COMPLETED` and `CANCELLED` as terminal states in Phase 6. Completed treatments should set `completedAt`; cancelled treatments should not set `completedAt`.
- **D-04:** Do not add `ON_HOLD`, `PROPOSED`, approval states, procedure-plan states, or correction/reopen flows in Phase 6.

### Treatment Record Shape
- **D-05:** Each treatment requires `clinicId`, `patientId`, `title`, `status`, `createdAt`, and `updatedAt`.
- **D-06:** Treatments may include optional `appointmentId`, `assignedDentistMembershipId`, `assignedAssistantMembershipId`, `code`, `summary`, `draftNotes`, and `completedAt`.
- **D-07:** If `appointmentId` is present, the treatment service must validate that the appointment belongs to the same clinic and patient as the treatment.
- **D-08:** Assigned treatment staff must be active same-clinic clinical memberships: dentist assignment should use `DENTIST`; assistant assignment should use `DENTAL_ASSISTANT`.
- **D-09:** Archived patients cannot receive new treatments. Existing treatments for archived patients remain readable to authorized clinical roles for traceability.
- **D-10:** Keep `code` as an optional clinic-entered reference string in Phase 6, not a procedure catalog, insurance code library, or billing automation trigger.

### Clinical Surfaces
- **D-11:** Add `/treatments` as a compact operational treatment list, not a card grid or deep clinical chart. The list should show patient, title or code, status, optional linked appointment cue, assigned staff, and updated date.
- **D-12:** Add dedicated pages for treatment creation, detail, and edit/status workflows so each record has a stable audit-friendly surface.
- **D-13:** Patient detail should replace the Phase 4 readiness panel with real active and recent treatment panels after Phase 6 ships.
- **D-14:** Appointment detail should show linked treatments and may offer a create-treatment path when the user has `treatments.write` and the appointment is accessible.
- **D-15:** Keep dashboard treatment readiness honest: after Phase 6, make treatment routes available only for roles with `treatments.read` or `treatments.write`.

### Notes, Permissions, And Audit
- **D-16:** `treatments.read` gates treatment list, detail, patient-linked treatment panels, and appointment-linked treatment panels.
- **D-17:** `treatments.write` gates create, edit, assignment, note updates, and status transitions.
- **D-18:** Preserve the current capability map: clinic owners, dentists, and dental assistants can work with treatments; receptionists and billing admins do not get treatment access in Phase 6.
- **D-19:** Treatment `summary` and `draftNotes` are short, human-authored operational fields. They must be labeled and validated as draft operational notes, not diagnosis, treatment recommendations, AI output, or clinical sign-off.
- **D-20:** Treatment actions must emit audit events for created, updated, status changed, completed, and cancelled actions.
- **D-21:** Treatment audit metadata must stay minimal and redacted: changed field names, previous and new status tokens, and safe correlation identifiers only. Do not store patient names, treatment titles, treatment codes, summaries, draft notes, appointment reasons, or full before/after snapshots in audit metadata.

### the agent's Discretion
- Exact Prisma relation names and index names, as long as every treatment record has `clinicId` and same-clinic relationship validation.
- Exact page/component breakdown, as long as the UI remains compact, light, operational, responsive, and consistent with Patient CRM and Appointments.
- Exact validation lengths for `title`, `code`, `summary`, and `draftNotes`, as long as free text stays bounded and operational.
- Exact empty-state wording, as long as it does not imply autonomous treatment planning, AI drafting, imaging, billing, or deep charting.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 6 goal, success criteria, and plan breakdown for Treatments.
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `TRT-01` through `TRT-04`.
- `.planning/PROJECT.md` - Active product constraints, build order, tenant boundary, privacy, and audit decisions.
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases.
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic context, demo seed, and audit foundation decisions.
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, and shared authorization decisions.
- `.planning/phases/03-operational-dashboard/03-CONTEXT.md` - Locked dashboard decisions about honest real data, readiness panels, and working-route-only navigation.
- `.planning/phases/04-patient-crm/04-CONTEXT.md` - Locked patient lifecycle, archive behavior, patient detail linkage expectations, and patient audit redaction rules.
- `.planning/phases/05-appointments/05-CONTEXT.md` - Locked appointment lifecycle, appointment detail pattern, appointment/patient linkage behavior, and appointment audit redaction rules.

### Product, Data, Security, And AI Docs
- `docs/PRD.md` - Treatment tracking workflow, clinical staff use case, and auditability expectations.
- `docs/MVP_SCOPE.md` - Treatment inclusion/exclusion boundaries and module acceptance criteria.
- `docs/DATA_MODEL.md` - Treatment model guidance, required `clinicId` rules, relationship guidance, RBAC capabilities, and audit event structure.
- `docs/SECURITY.md` - Treatment data sensitivity, tenant isolation, RBAC, audit logging, demo-data, and logging rules.
- `docs/AI_POLICY.md` - Prohibits autonomous treatment planning and requires any future AI content to be draft-only and human-reviewed.
- `AGENTS.md` - Documentation-first gate, required module order, UI/UX direction, and multi-tenant implementation rules.

### Existing Foundation Code
- `prisma/schema.prisma` - Current schema with `Clinic`, `Patient`, `Appointment`, `StaffMembership`, and `AuditLog` that Phase 6 must extend with `Treatment`.
- `prisma/seed.ts` - Current synthetic seed pattern that Phase 6 should extend with demo-only treatment records.
- `src/lib/auth/current-clinic.ts` - Existing `ACTIVE` membership-backed clinic context resolution.
- `src/lib/auth/capabilities.ts` - Existing `treatments.read` and `treatments.write` capability definitions.
- `src/lib/auth/require-capability.ts` - Shared capability guard for treatment DAL functions and mutations.
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and metadata sanitization constraints.
- `src/lib/patients/patients.ts` - Existing server-only DAL pattern for clinic-scoped patient validation and DTOs.
- `src/lib/appointments/appointments.ts` - Existing same-clinic appointment, patient, staff, list/detail, and linked-history patterns.
- `src/lib/appointments/lifecycle.ts` - Existing compact lifecycle helper pattern to mirror for treatment status transitions.
- `src/app/patients/[id]/page.tsx` - Current patient detail readiness panel that should become real treatment context after Phase 6.
- `src/app/appointments/[id]/page.tsx` - Current appointment detail surface that should show linked treatments after Phase 6.
- `src/lib/dashboard/dashboard-overview.ts` - Current dashboard readiness and quick-action contracts that should reflect Treatments availability after implementation.

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, DTO, and mutation security guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js authorization guidance for pages and Server Actions.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/auth/capabilities.ts`: Already defines `treatments.read` and `treatments.write`; owners have all capabilities, dentists and assistants can read/write treatments, and receptionists/billing admins currently do not have treatment access.
- `src/lib/auth/require-capability.ts`: Provides the shared server-only guard treatment list/detail/mutation DAL functions should use.
- `src/lib/audit/audit-log.ts`: Provides a clinic-scoped audit writer with whitelisted metadata. Treatment audit events must reuse this minimal pattern.
- `src/lib/patients/patients.ts`: Demonstrates current patient access, active/archive validation, clinic filtering, and minimal DTO style.
- `src/lib/appointments/appointments.ts`: Demonstrates same-clinic validation across patient, appointment, and staff relations plus linked patient-history panels.
- `src/lib/appointments/lifecycle.ts`: Provides a compact lifecycle helper pattern suitable for treatment status transition rules.
- `src/app/patients/page.tsx` and `src/app/appointments/page.tsx`: Provide compact table/list UI patterns for the treatment list.
- `src/app/patients/[id]/page.tsx` and `src/app/appointments/[id]/page.tsx`: Provide detail-page integration points for linked treatment panels.

### Established Patterns
- Data access stays server-only, DAL-oriented, and capability-checked rather than querying Prisma directly from presentation components.
- Mutations validate input at the boundary with strict Zod schemas and return minimal safe mutation results for audit orchestration.
- Audit logs store action/entity IDs, safe summaries, changed field names, and status tokens only. Do not log treatment note bodies, summaries, titles, codes, patient names, or full snapshots.
- UI is currently server-rendered, light healthcare SaaS, compact, responsive, and operational. Phase 6 should continue that style and avoid deep charting complexity.
- Dashboard quick actions and readiness items only link to working routes once treatment routes and models exist.

### Integration Points
- `prisma/schema.prisma`: Add `Treatment`, `TreatmentStatus`, clinic relation, patient relation, optional appointment relation, optional assigned dentist and assistant staff relations, completed timestamp, and clinic-scoped indexes.
- `prisma/seed.ts`: Add clearly synthetic treatments scoped to the demo clinic and existing demo patients/appointments/staff.
- `src/lib/treatments/`: Suggested home for treatment DAL/query/mutation services.
- `src/lib/treatments/lifecycle.ts`: Suggested home for treatment status transition helpers.
- `src/lib/validations/treatment.ts`: Suggested home for strict treatment create/update/status schemas.
- `src/app/treatments/page.tsx`: Compact treatment list route.
- `src/app/treatments/new/page.tsx`: Dedicated treatment creation route.
- `src/app/treatments/[id]/page.tsx`: Dedicated treatment detail route.
- `src/app/treatments/[id]/edit/page.tsx`: Dedicated treatment edit route.
- `src/app/treatments/actions.ts`: Suggested home for thin treatment Server Actions that call DAL services, write audit events, revalidate paths, and redirect.
- `src/app/patients/[id]/page.tsx`: Replace treatment readiness copy with real active/recent treatment panels.
- `src/app/appointments/[id]/page.tsx`: Add linked treatment context and create-treatment affordance for permitted roles.
- `src/lib/dashboard/dashboard-overview.ts`: Update Treatments readiness and quick actions after the module ships.

</code_context>

<specifics>
## Specific Ideas

- Treatments should feel like an operational clinical work queue: compact, searchable, status-aware, and tied to patient/appointment context.
- The useful MVP path is structured enough for Phase 7 billing linkage, but intentionally avoids a full dental charting system.
- Draft notes are allowed only as human-authored operational notes. The UI and copy should not imply diagnosis, treatment recommendation, AI generation, or clinician sign-off.
- Appointment-linked treatment creation is useful when work starts from a visit, but treatments must also be creatable from patient context because not every treatment starts from a scheduled appointment.

</specifics>

<deferred>
## Deferred Ideas

- Odontogram, tooth-surface charting, perio charting, imaging, radiographs, and specialty clinical charting - out of MVP scope.
- Procedure catalog, insurance CDT mapping, billing automation, and claim-ready coding rules - future billing or clinical expansion, not Phase 6.
- AI-generated treatment notes, visit summaries, or treatment-plan assistance - Phase 8 only if policy-compliant and human-reviewed.
- Reopen/correction workflows for completed or cancelled treatments - future phase if operational need is documented.
- Patient-facing treatment plans, approvals, portals, or communication flows - out of MVP staff-first scope.

</deferred>

---

*Phase: 06-treatments*
*Context gathered: 2026-04-27*
