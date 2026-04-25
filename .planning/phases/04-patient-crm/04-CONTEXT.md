# Phase 4: Patient CRM - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 4 delivers the clinic-scoped Patient CRM lifecycle foundation used by appointments, treatments, billing, and AI linkage in later phases. Authorized staff can create, search, list, view, update, and archive patient records inside the active clinic boundary.

This phase satisfies `PAT-01` through `PAT-05`: patient creation with demo-only data, clinic-scoped search/list, patient detail with linked operational context, permitted profile updates, and non-destructive archive behavior. It does not add appointment scheduling, treatment tracking, billing workflows, AI actions, patient portal access, medical-history authoring, file uploads, imaging storage, or an audit log viewing experience.

</domain>

<decisions>
## Implementation Decisions

### Patient Profile Shape
- **D-01:** Phase 4 should store a core operational patient profile: first name, last name, date of birth, sex, phone, email, address fields, status, optional external reference, short operational notes, created/updated timestamps, and archive timestamp.
- **D-02:** Patient notes are allowed as one short operational note field with validation and demo-only expectations. Do not introduce rich clinical notes or broad medical-history authoring in Phase 4.
- **D-03:** Initial patient lifecycle status should be limited to `ACTIVE` and `ARCHIVED`.
- **D-04:** Patients should support an optional clinic-local `externalReference` for synthetic chart/account numbers. It should be scoped to the clinic and usable in search.

### List And Search Workflow
- **D-05:** `/patients` should feel like a compact searchable operational table/directory, not a card grid or intake-first workspace.
- **D-06:** Patient list rows should show name, date-of-birth or age cue, phone/email, status, external reference, and updated date.
- **D-07:** Search should be server-side and clinic-scoped across patient name, contact fields, and external reference.
- **D-08:** Archived patients should be hidden by default and available through an explicit archived filter/view.

### Patient Detail Layout
- **D-09:** Patient detail should prioritize profile summary first, followed by operational context panels for later linked records.
- **D-10:** Future appointments, treatments, billing, and AI linkage should appear as honest readiness/empty panels only. Do not show fake counts, disabled future links, or placeholder records before those modules ship.
- **D-11:** Phase 4 should not add a dedicated audit/activity preview on patient detail. Capture patient audit events now for the Phase 9 audit UI.
- **D-12:** Detail actions should be permission-aware: roles with `patients.write` can edit and archive; roles with only `patients.read` get view-only patient detail.

### Create, Edit, And Archive Behavior
- **D-13:** Patient creation should use a dedicated `/patients/new` page with a focused form.
- **D-14:** Patient editing should use a dedicated `/patients/[id]/edit` page, ideally sharing form structure with patient creation where practical.
- **D-15:** After archive, staff should land on the patient detail page showing archived status and limited actions.
- **D-16:** Audit metadata for patient create/update/archive must remain minimal and redacted: changed field names, previous/new status for archive, and correlation identifiers if available. Do not store full before/after patient snapshots in audit metadata.

### Permission And Tenant Rules
- **D-17:** Patient data access must reuse the existing `ACTIVE` `StaffMembership` clinic context and static capability model rather than introducing route-local role checks.
- **D-18:** `patients.read` gates patient list/search/detail. `patients.write` gates create, edit, and archive mutations.
- **D-19:** Every patient query and mutation must filter by `clinicId` from the resolved clinic context in addition to patient identifiers where relevant.
- **D-20:** Patient archive is the only removal behavior in Phase 4. No destructive patient deletion controls or service methods should be introduced.

### the agent's Discretion
- Exact enum names and Prisma field names, as long as they preserve the selected `ACTIVE`/`ARCHIVED` lifecycle, clinic ownership, and future linkage needs.
- Exact patient form component breakdown and route file organization, as long as create/edit remain dedicated pages and validation stays strict.
- Exact responsive table/card fallback implementation for mobile, as long as desktop remains a compact operational directory.
- Exact wording for patient readiness panels, success notices, and empty states, as long as they are honest, operational, and avoid implying unavailable downstream workflows.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 4 goal, success criteria, and plan breakdown for Patient CRM.
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `PAT-01` through `PAT-05`.
- `.planning/PROJECT.md` - Active product constraints, build order, tenant boundary, privacy, and audit decisions.
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases.
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic context, demo seed, and audit foundation decisions.
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, and shared authorization decisions.
- `.planning/phases/03-operational-dashboard/03-CONTEXT.md` - Locked dashboard decisions about honest real data, readiness panels, and working-route-only navigation.

### Product, Data, And Security Docs
- `docs/PRD.md` - Patient intake, record creation, patient search, and auditability expectations.
- `docs/MVP_SCOPE.md` - Patient CRM inclusion/exclusion boundaries and module acceptance criteria.
- `docs/DATA_MODEL.md` - Patient model guidance, required `clinicId` rules, lifecycle/archive guidance, indexes, and audit event structure.
- `docs/SECURITY.md` - Patient data sensitivity, tenant isolation, RBAC, audit logging, demo-data, and logging rules.
- `docs/AI_POLICY.md` - AI remains out of scope until Phase 8; patient data must not be used in AI prompts in Phase 4.
- `AGENTS.md` - Documentation-first gate, required module order, UI/UX direction, and multi-tenant implementation rules.

### Existing Foundation Code
- `prisma/schema.prisma` - Current Prisma schema that Phase 4 must extend with `Patient` and clinic relation/indexes.
- `prisma/seed.ts` - Current synthetic seed pattern that Phase 4 should extend with demo-only patient records.
- `src/lib/auth/current-clinic.ts` - Existing `ACTIVE` membership-backed clinic context resolution.
- `src/lib/auth/capabilities.ts` - Existing `patients.read` and `patients.write` capability definitions.
- `src/lib/auth/require-capability.ts` - Shared capability guard for patient DAL functions and mutations.
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and metadata sanitization constraints.
- `src/lib/staff/staff-memberships.ts` - Existing server-only DAL pattern for clinic-scoped, capability-checked list and mutation services.
- `src/app/settings/staff/actions.ts` - Existing Server Action pattern for mutation, audit write, path revalidation, and redirect notices.
- `src/app/page.tsx` - Current operational dashboard page whose Patient CRM readiness and navigation should be updated after Phase 4.
- `src/lib/dashboard/dashboard-overview.ts` - Current dashboard readiness and quick-action contracts that should reflect Patient CRM availability after implementation.

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, DTO, and mutation security guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js authorization guidance for pages and Server Actions.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/auth/current-clinic.ts`: Resolves active clinic access through an `ACTIVE` `StaffMembership` and returns `clinicId`, `membershipId`, role, slug, and timezone for patient services.
- `src/lib/auth/capabilities.ts`: Already includes `patients.read` and `patients.write`, with owners, dentists, and receptionists allowed to write patients; assistants and billing admins can read patients.
- `src/lib/auth/require-capability.ts`: Provides the shared server-only guard that patient list/detail/mutation DAL functions should use.
- `src/lib/audit/audit-log.ts`: Provides a clinic-scoped audit writer with whitelisted metadata keys. Patient audit events should reuse this and avoid sensitive patient content.
- `src/lib/staff/staff-memberships.ts`: Demonstrates the current DAL style: server-only module, Zod validation, `requireCapability`, clinic-scoped Prisma queries, minimal DTOs, and safe mutation result contracts.
- `src/app/settings/staff/actions.ts`: Demonstrates the current Server Action style for mutation orchestration, audit logging, `revalidatePath`, and redirect-based notices.
- `src/app/page.tsx` and `src/lib/dashboard/dashboard-overview.ts`: Provide the existing dashboard surface and readiness contracts that should be updated to link to `/patients` once Patient CRM is available to the current role.

### Established Patterns
- Data access should stay server-only, DAL-oriented, and capability-checked instead of querying Prisma directly from broad presentation components.
- Mutations should validate input at the boundary with strict Zod schemas and return minimal safe mutation results for audit orchestration.
- Audit logs should store action/entity IDs, safe summaries, changed field names, and status tokens only. Do not log patient names, contact details, addresses, notes, or full snapshots.
- UI is currently server-rendered, light healthcare SaaS, compact, responsive, and operational. Phase 4 should continue that style while avoiding nested card bloat.
- The dashboard currently treats Patient CRM as not started. Phase 4 should convert Patient CRM readiness to available and add working navigation only when capabilities allow it.

### Integration Points
- `prisma/schema.prisma`: Add `Patient` model, clinic relation, `PatientStatus` enum or equivalent, `clinicId` indexes, search-supporting indexes, and archive timestamp.
- `prisma/seed.ts`: Add clearly synthetic patient records scoped to the demo clinic.
- `src/lib/patients/`: Suggested home for patient DAL/query/mutation services.
- `src/lib/validations/patient.ts`: Suggested home for strict patient create/update/search/archive schemas.
- `src/app/patients/page.tsx`: Patient search/list route.
- `src/app/patients/new/page.tsx`: Dedicated patient creation route.
- `src/app/patients/[id]/page.tsx`: Patient detail route.
- `src/app/patients/[id]/edit/page.tsx`: Dedicated patient edit route.
- `src/app/patients/actions.ts`: Suggested home for thin patient Server Actions that call DAL services, write audit events, revalidate paths, and redirect.
- `src/lib/dashboard/dashboard-overview.ts`: Update Patient CRM readiness/action state after routes and models exist.

</code_context>

<specifics>
## Specific Ideas

- Patient CRM should be compact and operational: searchable table/directory first, with create/edit on dedicated focused pages.
- Patient status should stay intentionally simple in Phase 4: `ACTIVE` or `ARCHIVED`.
- Patient detail should be useful without pretending future modules exist: profile summary plus honest empty/readiness panels for appointments, treatments, billing, and AI.
- Archived patients remain retained, visible through an explicit archived filter/view, and shown with limited actions on detail.

</specifics>

<deferred>
## Deferred Ideas

- Appointment scheduling and patient-linked schedule views - Phase 5.
- Treatment records, treatment status tracking, and clinical draft notes - Phase 6.
- Billing records, line items, and financial workflow linkage - Phase 7.
- AI patient-related draft assistance, provenance, and human review flows - Phase 8.
- Patient-specific audit/activity preview or full audit log filtering UI - Phase 9.
- Patient portal access, file uploads, imaging storage, advanced medical history authoring, and production PHI workflows - out of MVP scope unless future docs explicitly change.

</deferred>

---

*Phase: 04-patient-crm*
*Context gathered: 2026-04-25*
