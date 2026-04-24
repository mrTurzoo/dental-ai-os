# Phase 1: Foundation and Clinic Settings - Context

**Gathered:** 2026-04-25
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 1 delivers the tenant-safe Prisma and PostgreSQL foundation for Dental AI OS, establishes current clinic resolution and owner-only authorization needed to operate the first clinic workspace, and ships a small Clinic Settings UI for viewing and updating clinic profile, hours, scheduling defaults, and billing defaults.

This phase includes only the foundation required to satisfy `FND-01` through `FND-04` and `CLN-01` through `CLN-05`. It does not include broader staff management, invites, full capability-based RBAC UI, dashboard, patients, appointments, treatments, billing workflows, AI assistant workflows, or audit log viewing experiences.

</domain>

<decisions>
## Implementation Decisions

### Schema Foundation
- **D-01:** Phase 1 must set up Prisma for PostgreSQL and establish a tenant-aware base schema before broader app modules are built.
- **D-02:** The required Phase 1 entities are `Clinic`, `ClinicSettings`, `User`, `StaffMembership`, `AuditLog`, `Role`, and `MembershipStatus`.
- **D-03:** `StaffMembership` is the canonical membership model name for this codebase; do not introduce `ClinicMember` as a parallel or replacement name.
- **D-04:** Every clinic-owned Phase 1 record must include explicit `clinicId` handling consistent with project-wide tenant rules.

### Membership And Authorization Foundation
- **D-05:** Phase 1 includes only the minimal membership and authorization foundation needed to resolve the current clinic and restrict Clinic Settings access to clinic owners.
- **D-06:** Phase 1 includes a `Role` enum and a `MembershipStatus` enum, but it does not include full staff management, invite flows, or capability-driven RBAC UI.
- **D-07:** Current clinic resolution is part of Phase 1 and must be documented clearly enough that later staff-facing modules can build on it without redefining the tenant boundary.

### Clinic Settings Module Scope
- **D-08:** Phase 1 must include a small Clinic Settings UI, not just backend groundwork.
- **D-09:** The Clinic Settings scope in Phase 1 covers clinic profile, business hours, scheduling defaults, and billing defaults only.
- **D-10:** Phase 1 should satisfy only `FND-01` through `FND-04` and `CLN-01` through `CLN-05`.

### Demo Data And Audit Foundation
- **D-11:** Phase 1 must include demo-only seed data suitable for a believable local clinic environment without using real patient data.
- **D-12:** `AuditLog` is in scope as a foundation model in Phase 1, but Phase 1 does not include the later read-only audit log module experience.

### the agent's Discretion
- Exact Prisma package version pin, as long as it is stable and matched between `prisma` and `@prisma/client`
- Exact PostgreSQL-oriented column shapes and indexing strategy, as long as tenant and requirement constraints are preserved
- Exact implementation structure for the Prisma client, DAL modules, and thin Server Actions, as long as server-only boundaries are maintained
- Exact UI composition and shadcn/ui primitive selection for the small Clinic Settings surface, as long as it stays intentionally narrow

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Phase And Requirements
- `.planning/ROADMAP.md` - Phase 1 goal, success criteria, and plan breakdown for Foundation and Clinic Settings
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `FND-01` through `FND-04` and `CLN-01` through `CLN-05`
- `.planning/PROJECT.md` - Active product decisions, constraints, and current project context
- `.planning/STATE.md` - Current phase focus and existing planning blockers

### Product And Scope Docs
- `docs/PRD.md` - Product workflows and module expectations that Phase 1 must support without outrunning scope
- `docs/MVP_SCOPE.md` - MVP build order, Phase 1 clinic-settings scope, and global acceptance criteria
- `docs/DATA_MODEL.md` - Tenant rules, required entities, naming guidance, and RBAC foundation expectations
- `docs/SECURITY.md` - Tenant isolation, least privilege, audit, logging, and demo-data constraints
- `docs/AI_POLICY.md` - AI boundaries that remain out of scope in Phase 1 and must not be pulled in accidentally
- `AGENTS.md` - Repo operating rules, documentation-first gate, required module order, and implementation expectations

### Next.js Foundation Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server-first data access guidance for App Router
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - Recommended DAL and Server Action security patterns for new projects
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js guidance for auth, session management, and authorization boundaries

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/app/layout.tsx`: App Router root layout already exists and can host the eventual authenticated application shell
- `src/app/globals.css`: Global styling entry point is present for the initial Clinic Settings experience
- `package.json`: Next.js `16.2.4`, React `19.2.4`, Tailwind `4`, TypeScript, and ESLint are already installed

### Established Patterns
- The repo is still a near-empty Next.js App Router scaffold with starter pages and no implemented business modules yet
- Documentation already establishes a server-first, DAL-oriented, tenant-safe architecture, so Phase 1 should create those foundations rather than ad hoc route-level logic
- Prisma schema and seed files exist but are currently empty, making Phase 1 the true starting point for data modeling

### Integration Points
- `prisma/schema.prisma`: Prisma schema source of truth for Phase 1 entities and enums
- `prisma/seed.ts`: Synthetic seed entry point for demo clinic, owner user, and owner membership data
- `src/lib/db/`: Intended home for Prisma client and low-level data access helpers
- `src/lib/clinics/`: Intended home for clinic and clinic settings domain logic
- `src/lib/auth/`: Intended home for current clinic resolution and owner-only authorization helpers
- `src/app/`: Intended home for the small Clinic Settings routes, pages, and Server Actions

</code_context>

<specifics>
## Specific Ideas

- Keep Phase 1 as Foundation plus a small Clinic Settings UI rather than a backend-only milestone
- Use `StaffMembership` naming consistently throughout docs, schema, and code
- Restrict Phase 1 to owner-only Clinic Settings access
- Treat current clinic resolution as part of the foundation, not a later auth refinement

</specifics>

<deferred>
## Deferred Ideas

- Full staff management flows and invite workflows - Phase 2
- Capability-based RBAC UI and broader shared authorization behavior - Phase 2
- Dashboard - Phase 3
- Patients - Phase 4
- Appointments - Phase 5
- Treatments - Phase 6
- Billing workflows beyond clinic billing defaults - Phase 7
- AI assistant - Phase 8
- Audit log read-only viewing experience - Phase 9

</deferred>

---

*Phase: 01-foundation-and-clinic-settings*
*Context gathered: 2026-04-25*
