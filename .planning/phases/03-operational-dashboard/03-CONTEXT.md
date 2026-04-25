# Phase 3: Operational Dashboard - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 3 replaces the generic starter home screen with a clinic-scoped, role-aware operational dashboard backed by the existing clinic settings, staff membership, and capability-based RBAC foundations. The dashboard must help each staff role understand current clinic readiness and next work without inventing patient, appointment, treatment, billing, or AI records before those downstream modules exist.

This phase satisfies `DASH-01` through `DASH-03`: signed-in staff land on a clinic-scoped dashboard, dashboard content differs by role, and summary data is derived from real clinic-scoped records only. It does not add patient CRM, appointment scheduling, treatment tracking, billing workflows, AI workflows, coming-soon routes, broad analytics, or fake demo metrics.

</domain>

<decisions>
## Implementation Decisions

### Role-Specific Dashboard Content
- **D-01:** The dashboard must render a role-specific operational snapshot for each MVP role: `CLINIC_OWNER`, `DENTIST`, `RECEPTIONIST`, `DENTAL_ASSISTANT`, and `BILLING_ADMIN`.
- **D-02:** Role queue priorities should map to each role's real future workflow: owner sees clinic setup, staff, and admin readiness; dentist sees clinical work readiness; receptionist sees schedule and patient intake readiness; dental assistant sees treatment support readiness; billing admin sees billing readiness.
- **D-03:** Role-specific snapshots may include empty states and readiness states, but must not imply downstream workflows are usable before their phase ships.

### Real Data And Empty States
- **D-04:** Phase 3 must show real zero or empty states only. Do not add synthetic placeholder dashboard metrics for patient, appointment, treatment, billing, AI, or audit data.
- **D-05:** Use zero/null-safe summary fields only when a real schema model exists. If the schema/model does not exist yet, expose a readiness status instead of a fake count.
- **D-06:** Module readiness messaging should be honest and operational, for example "Patient CRM not started" or "0 active records" only when the underlying model exists and the count is real.

### Dashboard Layout
- **D-07:** The dashboard should use a dense clinic operations layout: clinic/header context, compact KPI or summary row, role queues, and module readiness/status panels.
- **D-08:** The UI should feel like a professional, light healthcare SaaS workspace built for scanning and repeated daily use, not a marketing page, broad analytics product, or oversized empty dashboard.
- **D-09:** Avoid nested card bloat and over-fragmented panels; keep the screen compact, responsive, and high-signal.

### Permission And Navigation Behavior
- **D-10:** Dashboard sections should be visible only when the current role has the relevant capability. Do not show disabled/locked teaser sections to roles that lack access.
- **D-11:** Link only to working routes in Phase 3, such as Clinic Settings and Staff Roles when the current role is permitted. Future modules should appear as readiness text only, not clickable routes.
- **D-12:** The dashboard query layer and UI must reuse the existing `ACTIVE` membership-backed clinic context and static capability model instead of introducing ad hoc role checks.

### the agent's Discretion
- Exact dashboard DTO shape, as long as it is server-only, clinic-scoped, role-aware, and returns only safe minimal data.
- Exact wording for readiness and empty-state labels, as long as it stays honest, operational, and does not imply unavailable modules are clickable or active.
- Exact UI component breakdown and Tailwind composition, as long as the layout follows the dense operational direction and existing light healthcare SaaS style.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 3 goal, success criteria, and plan breakdown for Operational Dashboard
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `DASH-01` through `DASH-03`
- `.planning/PROJECT.md` - Active product constraints, build order, and dashboard sequencing decisions
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic context, seed data, and audit foundation decisions
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, authorization, and staff route decisions

### Product And Security Docs
- `docs/PRD.md` - Dashboard product intent: clinic-level operational summary, role-based appointment/task visibility, and basic KPIs
- `docs/MVP_SCOPE.md` - Dashboard inclusion/exclusion boundaries, role-aware overview cards/lists, honest counts, and actionable snapshots
- `docs/DATA_MODEL.md` - Tenant-owned record rules and downstream model expectations that dashboard summaries must not outrun
- `docs/SECURITY.md` - Tenant isolation, RBAC, least privilege, logging, and cross-tenant dashboard analytics risks
- `docs/AI_POLICY.md` - AI assistant remains out of scope until Phase 8 and must not be implied by dashboard copy
- `AGENTS.md` - Documentation-first gate, required module order, UI/UX direction, and multi-tenant requirements

### Existing Foundation Code
- `prisma/schema.prisma` - Current real models available to dashboard queries: Clinic, ClinicSettings, User, StaffMembership, and AuditLog
- `prisma/seed.ts` - Current synthetic clinic and staff seed data available for real Phase 3 dashboard summaries
- `src/lib/auth/current-clinic.ts` - Existing `ACTIVE` membership-backed clinic context resolution
- `src/lib/auth/capabilities.ts` - Static role-to-capability mapping that should drive dashboard visibility
- `src/lib/auth/require-capability.ts` - Shared capability guard for server-only data access
- `src/lib/auth/require-owner.ts` - Existing owner guard for owner-only settings routes
- `src/lib/staff/staff-memberships.ts` - Existing staff list DTO and clinic-scoped staff DAL pattern
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and redacted metadata constraints
- `src/app/page.tsx` - Current generic starter home screen that Phase 3 should replace
- `src/app/settings/page.tsx` - Working Clinic Settings route that dashboard may link to for permitted roles
- `src/app/settings/staff/page.tsx` - Working Staff Roles route that dashboard may link to for permitted owner roles

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, and minimal DTO guidance
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Authorization guidance for route and action access checks

### Project Research Notes
- `.planning/research/PITFALLS.md` - Dashboard-specific pitfalls: fake metrics, oversized empty layouts, expensive queries, and dashboard-first sequencing risks
- `.planning/research/FEATURES.md` - Dense, role-aware operational workspace as a product differentiator
- `.planning/research/ARCHITECTURE.md` - Dashboard query performance and over-fetching cautions

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/auth/current-clinic.ts`: Resolves current clinic access through an `ACTIVE` membership and returns the role, membership, clinic, slug, and timezone needed for dashboard context.
- `src/lib/auth/capabilities.ts`: Provides the role-to-capability matrix that should control which dashboard sections and working links are visible.
- `src/lib/auth/require-capability.ts`: Provides a shared server-only guard for dashboard DAL functions.
- `src/lib/staff/staff-memberships.ts`: Demonstrates the existing server-only DAL style, clinic-scoped queries, minimal DTO return values, and capability enforcement.
- `prisma/schema.prisma`: Provides real Phase 3 query sources for clinic, settings, staff membership, user, and audit counts; it does not yet contain patient, appointment, treatment, billing, or AI artifact models.
- `src/app/settings/page.tsx` and `src/app/settings/staff/page.tsx`: Provide working routes and light healthcare SaaS styling patterns the dashboard can align with.

### Established Patterns
- Data access should remain server-only, DAL-oriented, and capability-checked rather than querying Prisma directly from broad UI code.
- Current clinic resolution and role checks are already separated; Phase 3 should preserve that separation and build dashboard visibility from capabilities.
- Existing UI uses Tailwind with a clean white/light healthcare admin aesthetic, compact tables/forms, and server-rendered pages.
- Audit and security docs require minimal, redacted data exposure. Dashboard summaries must avoid sensitive content and cross-tenant counts.

### Integration Points
- `src/app/page.tsx`: Replace the generic starter page with the signed-in clinic dashboard route.
- `src/lib/dashboard/`: Suggested home for role-aware dashboard summary contracts and clinic-scoped query helpers.
- `src/lib/auth/capabilities.ts`: Source of truth for allowed dashboard sections and working navigation links.
- `src/app/settings/page.tsx` and `src/app/settings/staff/page.tsx`: Current working dashboard destinations when role capabilities allow access.

</code_context>

<specifics>
## Specific Ideas

- The dashboard should feel operational and role-aware without inventing data from modules that do not exist yet.
- Show honest empty states and module readiness messaging instead of fake patient, appointment, billing, treatment, or AI metrics.
- Future modules should appear as readiness text only until their routes and models exist.
- Owners should see clinic setup, staff, and admin readiness; dentists clinical work readiness; receptionists schedule and patient intake readiness; assistants treatment support readiness; billing admins billing readiness.

</specifics>

<deferred>
## Deferred Ideas

- Patient CRM records, search, list, detail, and archive workflows - Phase 4
- Appointment scheduling, status changes, and schedule queues - Phase 5
- Treatment records and clinical workflow states - Phase 6
- Billing records, line items, totals, and financial workflows - Phase 7
- AI draft assistant requests and review states - Phase 8
- Read-only audit log UI and filtering - Phase 9
- Clickable coming-soon pages for unavailable modules - deferred unless explicitly planned later
- Predictive analytics, charts, and complex drill-down reporting - excluded from MVP dashboard scope

</deferred>

---

*Phase: 03-operational-dashboard*
*Context gathered: 2026-04-25*
