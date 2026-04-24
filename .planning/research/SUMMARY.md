# Project Research Summary

**Project:** Dental AI OS
**Domain:** Privacy-first multi-tenant dental clinic SaaS
**Researched:** 2026-04-25
**Confidence:** HIGH

## Executive Summary

Dental AI OS is best approached as a tenant-safe operational web application first and an AI-enabled product second. The research across the existing project docs points to a server-first Next.js architecture with Prisma and PostgreSQL enforcing clinic boundaries, shared membership and capability checks for every staff action, and audit capture embedded directly into sensitive workflows.

The strongest roadmap implication is sequencing. Prisma foundation, clinic tenancy, and clinic settings must come before dashboard polish; staff roles and RBAC must come before patient, scheduling, treatment, billing, and AI features; and audit capture must be treated as infrastructure even though the read-only audit log UI is scheduled last. The main risks are cross-tenant leakage, scattered permission logic, weak audit coverage, and AI scope drift into unsafe behavior.

## Key Findings

### Recommended Stack

The existing scaffold already aligns with the desired stack: Next.js App Router, React 19, Tailwind 4, and TypeScript. The missing foundation work is Prisma plus PostgreSQL modeling for clinic-owned entities, followed by shared auth, membership, audit, and AI boundaries that keep sensitive logic on the server.

**Core technologies:**
- Next.js App Router: server-first product shell and route architecture
- PostgreSQL plus Prisma: relational foundation for clinic-scoped workflows and auditability
- TypeScript: explicit contracts for tenant, RBAC, and domain invariants

### Expected Features

The table stakes are clear from the product docs: clinic tenancy, clinic settings, staff RBAC, patient CRM, appointments, treatments, billing, auditability, and narrow AI drafting. The main differentiators are privacy-first AI review flows and audit-first operational trust rather than flashy automation.

**Must have (table stakes):**
- Tenant-safe clinic workspace and clinic settings
- Staff membership and RBAC
- Patient, appointment, treatment, and billing workflows
- Audit capture and audit visibility

**Should have (competitive):**
- Draft-only AI assistance with review states
- Role-aware operational dashboarding

**Defer (v2+):**
- Patient self-service
- Insurance and payment integrations
- Advanced analytics and enterprise rollups

### Architecture Approach

The recommended architecture is a modular monolith: App Router pages on top, shared auth and membership guards, domain-oriented server modules, Prisma-backed persistence, a centralized audit writer, and a narrow AI service boundary. This structure fits the current repo, preserves strict tenant rules, and keeps future module growth manageable.

**Major components:**
1. Auth and membership layer - resolves clinic context and capabilities
2. Domain services - own business rules for clinics, staff, patients, appointments, treatments, billing, AI, and audit
3. Prisma data layer - persists clinic-scoped entities with explicit tenant constraints

### Critical Pitfalls

1. **Late tenant enforcement** - prevent by modeling `clinicId` and same-clinic validation in Phase 1
2. **UI-only RBAC** - prevent by enforcing permissions in guards, actions, and domain services in Phase 2
3. **Delayed audit infrastructure** - prevent by wiring audit emission into sensitive workflows before their UI is complete
4. **Unsafe AI expansion** - prevent by keeping AI draft-only with review states and sanitized inputs
5. **Dashboard-first sequencing** - prevent by following the documented module order

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Foundation and Clinic Settings
**Rationale:** Every later workflow depends on tenant-safe schema and clinic defaults.
**Delivers:** Prisma schema foundation, synthetic seeds, clinic model, clinic settings model, and the first operational module.
**Addresses:** Tenant foundation and clinic settings expectations.
**Avoids:** Late tenancy retrofits and hidden defaults.

### Phase 2: Staff Roles and RBAC
**Rationale:** Permissions must be trustworthy before broader staff workflows ship.
**Delivers:** Membership model, role-to-capability mapping, and authorization guards.
**Uses:** Shared auth and domain guard stack.
**Implements:** Access-control architecture component.

### Phase 3: Dashboard
**Rationale:** Summary UI should rest on real clinic and permission foundations.
**Delivers:** Role-aware dashboard fed by real data and safe summary queries.

### Phase 4: Patient CRM
**Rationale:** Patients are the core record that scheduling, treatment, and billing depend on.
**Delivers:** Patient lifecycle management and searchable clinic-scoped records.

### Phase 5: Appointments
**Rationale:** Scheduling depends on patients plus clinic settings defaults.
**Delivers:** Appointment creation, status updates, and schedule views.

### Phase 6: Treatments
**Rationale:** Treatment workflows depend on patients and often appointments.
**Delivers:** Treatment tracking with staff assignment and draft operational notes.

### Phase 7: Billing
**Rationale:** Billing becomes reliable only once treatment and appointment context exist.
**Delivers:** Billing records, line items, totals, and payment state.

### Phase 8: AI Assistant
**Rationale:** AI should be built only after the product has stable operational data and review boundaries.
**Delivers:** Draft-only AI workflows with provenance and approval states.

### Phase 9: Audit Logs
**Rationale:** The read-only investigation UI comes last, but it consumes audit events emitted earlier.
**Delivers:** Filterable clinic-scoped audit log visibility for authorized staff.

### Phase Ordering Rationale

- Phase 1 starts with Prisma and clinic settings because the user explicitly wants foundation plus settings before dashboard UI.
- Phase 2 secures access before records and workflows expand.
- Phases 4 through 7 follow the documented operational dependency chain: patient -> appointment -> treatment -> billing.
- Phase 8 waits for stable data and review boundaries.
- Phase 9 surfaces the audit history accumulated throughout prior phases.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 1:** Final auth and session integration details for Next.js 16 plus Prisma
- **Phase 8:** Safe prompt boundaries, review UX, and AI artifact lifecycle details

Phases with standard patterns:
- **Phase 4:** Patient CRUD within a tenant-safe service layer
- **Phase 5:** Appointment lifecycle and schedule views
- **Phase 7:** Billing record and line-item modeling with Decimal money fields

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | The target stack is already mandated by repo instructions and partially scaffolded |
| Features | HIGH | Product docs clearly define included and excluded MVP scope |
| Architecture | HIGH | The docs strongly constrain tenancy, RBAC, audit, and AI boundaries |
| Pitfalls | HIGH | Main risks are explicitly described in security, data, and AI docs |

**Overall confidence:** HIGH

### Gaps to Address

- Auth library and session implementation details still need a concrete Phase 1 decision.
- The exact shadcn/ui component set can wait until the first staff-facing forms are planned.

## Sources

### Primary (HIGH confidence)
- `docs/PRD.md` - product expectations and workflows
- `docs/MVP_SCOPE.md` - module scope, build order, and acceptance criteria
- `docs/DATA_MODEL.md` - schema rules and RBAC guidance
- `docs/SECURITY.md` - privacy, tenant isolation, and logging constraints
- `docs/AI_POLICY.md` - AI safety and review requirements
- `AGENTS.md` - repo-level implementation rules

---
*Research completed: 2026-04-25*
*Ready for roadmap: yes*
