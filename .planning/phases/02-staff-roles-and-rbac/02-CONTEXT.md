# Phase 2: Staff Roles and RBAC - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 2 delivers the clinic-scoped staff membership management and shared authorization foundation that all later staff-facing modules depend on. It extends the existing Phase 1 clinic context model without changing the tenant boundary: access continues to resolve through an `ACTIVE` `StaffMembership`, and authorization is layered on top through shared capability checks.

This phase includes only the scope required to satisfy `STAF-01` through `STAF-05`: MVP role handling, static capability mapping in code, owner-only staff membership management, and consistent denial of missing, inactive, or unauthorized memberships across pages, server actions, and data access. It does not include a real invite workflow, custom permission builders, downstream operational modules, or a broader auth system redesign.

</domain>

<decisions>
## Implementation Decisions

### Role Model
- **D-01:** Phase 2 keeps the existing MVP `Role` enum as the source of truth in the database: `CLINIC_OWNER`, `DENTIST`, `RECEPTIONIST`, `DENTAL_ASSISTANT`, and `BILLING_ADMIN`.
- **D-02:** Phase 2 does not introduce a separate clinic admin role. Staff-management authority remains with `CLINIC_OWNER` only.
- **D-03:** Phase 2 uses static code-based capability mapping for authorization. It does not introduce a database-backed capability table, custom permission builder, or configurable permission UI.

### Membership And Authorization Scope
- **D-04:** Current clinic resolution continues to rely on an `ACTIVE` `StaffMembership`; Phase 2 builds on that pattern rather than replacing it.
- **D-05:** Shared authorization checks must be capability-based and reusable across pages, server actions, and server-only DAL modules so downstream phases do not repeat ad hoc role checks.
- **D-06:** Billing and AI review permissions must be explicitly narrower than general patient access in the Phase 2 capability model, even if the actual billing and AI workflows ship later.

### Staff Roles Page
- **D-07:** Phase 2 includes a Staff Roles page as the primary UI surface for this module.
- **D-08:** The Staff Roles page is `CLINIC_OWNER`-only in Phase 2 for both viewing and management. No other role can view or manage staff memberships in this phase.
- **D-09:** The Staff Roles page scope is intentionally narrow: clinic-scoped list/read view plus membership management actions showing only minimal operational fields such as name, email, role, status, and job title.
- **D-09a:** Premium UI/UX guidance in Phase 2 applies only to `src/app/settings/staff/page.tsx`. It does not authorize design-driven changes to Prisma, auth helpers, capabilities, audit helpers, validation modules, or server action logic.
- **D-09b:** The Staff Roles page must not present a broad employee-directory feel. It should remain a clean white/light owner-only settings surface with dense-but-readable layout, no dashboard framing, no invite UI, no delete controls, and no extra profile fields beyond `name`, `email`, `role`, `status`, and `jobTitle`.

### Membership Management Actions
- **D-10:** Phase 2 includes staff membership create, role update, deactivate, and reactivate flows.
- **D-11:** Direct staff creation is allowed in Phase 2 for demo, development, and local workflows only.
- **D-12:** Phase 2 does not include destructive staff deletion. Membership lifecycle changes must use status transitions such as deactivate and reactivate instead.
- **D-13:** `INVITED` status may exist internally, but no invite email, token, acceptance, resend, or expiry workflow is in scope for Phase 2.

### Audit Coverage
- **D-14:** Phase 2 must capture minimal audit events for staff membership creation, role changes, and membership status changes.
- **D-15:** Audit metadata for Phase 2 must remain minimal and redacted, limited to safe identifiers such as changed field names, previous role, new role, previous status, new status, and correlation identifiers.

### the agent's Discretion
- Exact capability names and helper boundaries, as long as they remain static, clinic-scoped, and shared across pages, actions, and DAL code
- Exact DTO shape returned to the Staff Roles page, as long as it remains minimal and avoids exposing unnecessary user data
- Exact UI composition and shadcn/ui primitive choices for `src/app/settings/staff/page.tsx` only, as long as it stays owner-only, intentionally narrow, and limited to the approved visible fields

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 2 goal, success criteria, and plan breakdown for Staff Roles and RBAC
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `STAF-01` through `STAF-05`
- `.planning/PROJECT.md` - Active product constraints and the pending decision to model permissions as clinic-scoped capabilities in code
- `.planning/STATE.md` - Current project position and Phase 1 carry-forward notes affecting Phase 2
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked Phase 1 decisions about `StaffMembership` naming, ACTIVE membership-based clinic resolution, owner layering, and audit privacy behavior

### Product And Security Docs
- `docs/PRD.md` - Staff roles product intent, role list, and clinic-scoped staff management expectations
- `docs/MVP_SCOPE.md` - MVP Phase 2 inclusion and exclusion boundaries for staff roles, role assignment, and inactive membership handling
- `docs/DATA_MODEL.md` - Authoritative MVP role list, `StaffMembership` guidance, capability-model recommendation, and audit event structure guidance
- `docs/SECURITY.md` - RBAC principles, least-privilege expectations, enforcement layers, and audit logging constraints
- `docs/AI_POLICY.md` - AI review must remain role-gated and draft-only in later phases; Phase 2 must not imply autonomous AI authority
- `AGENTS.md` - Repo operating rules, documentation-first gate, build order, multi-tenant requirements, and security expectations

### Existing Foundation Code
- `prisma/schema.prisma` - Existing `Role`, `MembershipStatus`, `StaffMembership`, and `AuditLog` foundation that Phase 2 must extend rather than replace
- `src/lib/auth/current-clinic.ts` - Existing ACTIVE membership-backed clinic resolution helper that Phase 2 must preserve
- `src/lib/auth/require-owner.ts` - Existing owner authorization pattern that Phase 2 should build on for owner-only staff management
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and metadata redaction rules that Phase 2 membership events must follow

### Next.js Security Guidance
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js guidance for DAL-based authorization, page checks, and action-level auth revalidation
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - Current Next.js guidance for server-only DAL patterns, authorization in mutations, and minimal return values

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `prisma/schema.prisma`: Already contains the MVP role enum, membership status enum, `StaffMembership`, and `AuditLog` foundation models needed for Phase 2
- `src/lib/auth/current-clinic.ts`: Already resolves current clinic access through an `ACTIVE` membership and returns a minimal clinic-context DTO
- `src/lib/auth/require-owner.ts`: Already composes clinic resolution with an owner-only guard that can anchor owner-only staff management behavior
- `src/lib/audit/audit-log.ts`: Already provides a server-only minimal audit writer with clinic-scoped actor validation and metadata sanitization

### Established Patterns
- The codebase already follows a server-only Prisma DAL pattern and should keep authorization close to the data layer instead of relying on UI-only checks
- Phase 1 separated clinic-context resolution from owner authorization; Phase 2 should preserve that separation and add shared capability checks rather than folding everything into owner-only logic
- Audit behavior is already privacy-minimized and clinic-scoped; staff membership audit events should use the same minimal contract instead of introducing free-text payloads

### Integration Points
- `prisma/schema.prisma`: Extend only as needed for Phase 2 without renaming `StaffMembership` or changing the tenant boundary
- `src/lib/auth/`: Home for shared capability mapping and reusable membership authorization helpers
- `src/lib/audit/`: Home for Phase 2 staff membership audit event writes
- `src/app/`: Home for the owner-only Staff Roles page and related thin server actions

</code_context>

<specifics>
## Specific Ideas

- Keep Phase 2 focused on shared authorization infrastructure plus a narrow owner-only staff management surface
- Use the existing role enum for database storage and map it to capabilities in code
- Allow direct staff creation only for demo and local workflows so planning does not assume a production invite system
- Treat `INVITED` as an internal lifecycle state only in this phase, not as a shipped invite experience
- Keep staff lifecycle non-destructive by using deactivate and reactivate instead of delete

</specifics>

<deferred>
## Deferred Ideas

- Real invite email delivery, invite tokens, acceptance, resend, and expiry flows - future phase
- A separate non-owner clinic admin role - future phase if the product later needs delegated staff administration
- Database-backed or UI-configurable custom permissions - v2 and later only
- Cross-clinic staff switching within one session - deferred beyond MVP unless intentionally designed later
- Dashboard, patients, appointments, treatments, billing workflows, AI workflows, and audit log UI - later roadmap phases

</deferred>

---

*Phase: 02-staff-roles-and-rbac*
*Context gathered: 2026-04-25*
