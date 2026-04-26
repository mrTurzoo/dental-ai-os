# Phase 5: Appointments - Context

**Gathered:** 2026-04-26
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 5 delivers clinic-scoped appointment scheduling workflows tied to active patients and clinic scheduling defaults. Authorized staff can create, reschedule, cancel, update appointment status, and view daily and near-term schedules for the current clinic.

This phase satisfies `APT-01` through `APT-04`: appointments link to valid same-clinic patients, status and schedule changes are supported, schedule views remain clinic-scoped, and scheduling behavior reads the business hours and slot defaults established in Clinic Settings. It does not add patient self-booking, waitlists, messaging automation, production reminders, optimization engines, treatment charting, billing workflows, or audit log viewing.

</domain>

<decisions>
## Implementation Decisions

### Schedule Views
- **D-01:** `/appointments` should default to a today-first agenda with a compact near-term panel for the next 7 days. This is the most useful MVP shape because front-desk staff need today's schedule first, while clinic staff still need near-term awareness.
- **D-02:** Do not make a week grid the default in Phase 5. A full 7-day grid is more complex, harder to make dense on mobile, and less direct for the receptionist workflow.
- **D-03:** Appointment lists should group primarily by scheduled time. Assigned staff and chair or room can appear as row metadata and later filters, but they should not become the primary grouping in MVP.
- **D-04:** Use a dedicated appointment detail page at `/appointments/[id]`. This gives appointments a stable audit-friendly and shareable operational surface instead of hiding important state in an inline expanded row.
- **D-05:** Patient detail should show upcoming and recent appointment history once Phase 5 ships. This is more useful than upcoming-only because staff need immediate continuity without leaving the patient record.

### Appointment Lifecycle
- **D-06:** Appointment status should use a small operational enum: `SCHEDULED`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`, and `NO_SHOW`.
- **D-07:** Rescheduling should be represented as a schedule change action, not as a separate long-lived status. The appointment keeps its appropriate active status while `scheduledStartAt` and `scheduledEndAt` change.
- **D-08:** Terminal MVP statuses are `COMPLETED`, `CANCELLED`, and `NO_SHOW`. Completed and cancelled appointments should not be edited except through future explicitly planned correction workflows.
- **D-09:** Status transitions should stay simple and operational: scheduled or confirmed appointments can be cancelled, marked no-show, rescheduled, confirmed, or checked in; checked-in appointments can be completed.

### Booking And Rescheduling Rules
- **D-10:** Creating an appointment requires an active same-clinic patient, scheduled start and end time, a short reason, and a current clinic context. Assigned staff, chair or room, and operational notes are optional.
- **D-11:** Scheduling should read clinic business hours and default slot settings. Phase 5 should default duration from clinic settings and reject outside-hours appointments instead of adding an override workflow.
- **D-12:** Archived patients cannot receive new appointments. This preserves the Phase 4 archive rule and avoids creating new operational links from inactive records.
- **D-13:** If assigned staff or chair or room is provided, Phase 5 should prevent overlapping active appointments for that same assigned staff member or room. It should not attempt a broader optimization engine or waitlist.
- **D-14:** Appointment notes are allowed only as short operational notes with validation. Do not introduce clinical treatment notes, rich medical history, or AI-generated summaries in Phase 5.

### Roles, Permissions, And Audit
- **D-15:** `appointments.read` should gate schedule list, appointment detail, and patient-linked appointment panels.
- **D-16:** `appointments.write` should gate appointment creation, rescheduling, cancellation, and status updates in Phase 5.
- **D-17:** Keep Phase 5 write access narrow: clinic owners and receptionists can write appointments; dentists and dental assistants can read appointment context but should not mutate the schedule in MVP unless the capability map is deliberately changed during planning.
- **D-18:** Billing admins should not receive appointment visibility by default in Phase 5 unless a later billing workflow needs appointment context through billing-specific screens.
- **D-19:** Appointment actions must emit audit events for created, updated, rescheduled, cancelled, and status-changed actions.
- **D-20:** Appointment audit metadata must stay minimal and redacted: changed field names, previous and new status tokens when status changes, and safe correlation identifiers only. Do not store patient names, appointment reason text, notes, room names, or full before/after snapshots in audit metadata.

### the agent's Discretion
- Exact route component structure and UI component breakdown, as long as the schedule stays today-first, compact, responsive, and role-aware.
- Exact appointment form layout, as long as required fields and same-clinic validation are preserved.
- Exact enum names and transition helper names, as long as the selected lifecycle semantics remain intact.
- Exact copy for empty, success, and validation states, as long as it stays operational and does not imply unshipped reminders, online booking, treatment, or billing workflows are active.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 5 goal, success criteria, and plan breakdown for Appointments.
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `APT-01` through `APT-04`.
- `.planning/PROJECT.md` - Active product constraints, build order, tenant boundary, privacy, and audit decisions.
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases.
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic settings, scheduling defaults, and audit foundation decisions.
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, and shared authorization decisions.
- `.planning/phases/03-operational-dashboard/03-CONTEXT.md` - Locked dashboard decisions about honest real data, readiness panels, and working-route-only navigation.
- `.planning/phases/04-patient-crm/04-CONTEXT.md` - Locked patient lifecycle, archive behavior, patient detail linkage expectations, and patient audit redaction rules.

### Product, Data, And Security Docs
- `docs/PRD.md` - Appointment management workflow, role expectations, scheduling use cases, and auditability expectations.
- `docs/MVP_SCOPE.md` - Appointment inclusion and exclusion boundaries, daily and near-term schedule views, and module acceptance criteria.
- `docs/DATA_MODEL.md` - Appointment model guidance, required `clinicId` rules, relationship guidance, status fields, and index recommendations.
- `docs/SECURITY.md` - Appointment data sensitivity, tenant isolation, RBAC, audit logging, demo-data, and logging rules.
- `docs/AI_POLICY.md` - AI remains out of scope until Phase 8; appointment notes and summaries must not introduce AI behavior in Phase 5.
- `AGENTS.md` - Documentation-first gate, required module order, UI/UX direction, and multi-tenant implementation rules.

### Existing Foundation Code
- `prisma/schema.prisma` - Current schema with `Clinic`, `ClinicSettings`, `StaffMembership`, `Patient`, and `AuditLog` that Phase 5 must extend with `Appointment`.
- `src/lib/auth/current-clinic.ts` - Existing `ACTIVE` membership-backed clinic context resolution.
- `src/lib/auth/capabilities.ts` - Existing `appointments.read` and `appointments.write` capability definitions.
- `src/lib/auth/require-capability.ts` - Shared capability guard for appointment DAL functions and mutations.
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and metadata sanitization constraints.
- `src/lib/patients/patients.ts` - Existing server-only DAL pattern for clinic-scoped patient validation and DTOs.
- `src/app/patients/actions.ts` - Existing Server Action pattern for mutation, audit write, path revalidation, and redirect notices.
- `src/app/patients/page.tsx` - Existing compact operational list UI pattern that appointment schedule views should align with.
- `src/app/patients/[id]/page.tsx` - Existing patient detail readiness panels that should be updated with real appointment panels after Phase 5.
- `src/lib/dashboard/dashboard-overview.ts` - Current dashboard readiness and quick-action contracts that should reflect Appointments availability after implementation.

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, DTO, and mutation security guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js authorization guidance for pages and Server Actions.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/auth/current-clinic.ts`: Resolves active clinic access through an `ACTIVE` `StaffMembership` and returns clinic, membership, role, slug, and timezone context needed for appointment services.
- `src/lib/auth/capabilities.ts`: Already defines `appointments.read` and `appointments.write`; owners have all capabilities, receptionists can read and write appointments, dentists and assistants can read appointments, and billing admins currently have no appointment access.
- `src/lib/auth/require-capability.ts`: Provides the shared server-only guard appointment list/detail/mutation DAL functions should use.
- `src/lib/audit/audit-log.ts`: Provides a clinic-scoped audit writer with whitelisted metadata. Appointment audit events must reuse this minimal pattern.
- `src/lib/patients/patients.ts`: Demonstrates the current DAL style: server-only module, Zod validation, `requireCapability`, clinic-scoped Prisma queries, minimal DTOs, and safe mutation result contracts.
- `src/app/patients/actions.ts`: Demonstrates Server Action orchestration with validation, domain mutation calls, audit logging, `revalidatePath`, and redirects.
- `src/app/patients/page.tsx`: Provides a compact table plus mobile-card UI pattern suitable for appointment agenda views.
- `src/app/patients/[id]/page.tsx`: Contains readiness panels for appointments that should become real upcoming/recent appointment context after Phase 5.
- `src/lib/dashboard/dashboard-overview.ts`: Currently marks Appointments as foundation-ready based on settings; Phase 5 should make it available and add working navigation when capabilities allow.

### Established Patterns
- Data access should stay server-only, DAL-oriented, and capability-checked instead of querying Prisma directly from presentation components.
- Mutations should validate input at the boundary with strict Zod schemas and return minimal safe mutation results for audit orchestration.
- Audit logs should store action/entity IDs, safe summaries, changed field names, and status tokens only. Do not log patient names, appointment reason text, notes, or full snapshots.
- UI is currently server-rendered, light healthcare SaaS, compact, responsive, and operational. Phase 5 should continue that style while avoiding nested card bloat and full calendar-suite complexity.
- Dashboard quick actions and readiness items should only link to working routes once appointment routes and models exist.

### Integration Points
- `prisma/schema.prisma`: Add `Appointment`, `AppointmentStatus`, clinic relation, patient relation, optional assigned staff relation, scheduling timestamps, `cancelledAt`, indexes for clinic/time/status/patient, and same-clinic validation support.
- `prisma/seed.ts`: Add clearly synthetic appointments scoped to the demo clinic and existing demo patients.
- `src/lib/appointments/`: Suggested home for appointment DAL/query/mutation services.
- `src/lib/validations/appointment.ts`: Suggested home for strict appointment create/update/reschedule/status schemas.
- `src/app/appointments/page.tsx`: Today-first agenda and near-term schedule route.
- `src/app/appointments/new/page.tsx`: Dedicated appointment creation route.
- `src/app/appointments/[id]/page.tsx`: Dedicated appointment detail route.
- `src/app/appointments/[id]/edit/page.tsx`: Dedicated appointment edit or reschedule route if planning chooses page-based editing.
- `src/app/appointments/actions.ts`: Suggested home for thin appointment Server Actions that call DAL services, write audit events, revalidate paths, and redirect.
- `src/app/patients/[id]/page.tsx`: Replace Phase 4 readiness copy with real upcoming and recent appointment panels.
- `src/lib/dashboard/dashboard-overview.ts`: Update Appointments readiness and quick actions after the module ships.

</code_context>

<specifics>
## Specific Ideas

- Today-first agenda is the useful default because dental clinic scheduling is daily and operational, not analytics-first.
- Week grid is intentionally deferred because it adds calendar complexity before the MVP has enough scheduling depth to justify it.
- Time grouping is the MVP default because it matches how front desk staff triage the day; staff and room are useful context, not the main navigation axis yet.
- A dedicated appointment detail page is preferred because appointments need stable URLs, audit-friendly status context, and room to grow into treatment and billing links later.
- Patient detail should show both upcoming and recent appointment history so staff can understand continuity from the patient record without jumping into the full schedule.

</specifics>

<deferred>
## Deferred Ideas

- Full week or month calendar grid - future enhancement after the agenda workflow is stable.
- Patient self-booking and online booking - out of MVP scope.
- Waitlist management and schedule optimization - out of Phase 5 scope.
- Reminder messaging, SMS, email, and production communication automation - out of MVP scope.
- Treatment workflow creation from appointments - Phase 6.
- Billing creation from appointments - Phase 7.
- AI-generated appointment summaries, drafts, or follow-up content - Phase 8.
- Appointment audit log browsing and filtering UI - Phase 9.

</deferred>

---

*Phase: 05-appointments*
*Context gathered: 2026-04-26*
