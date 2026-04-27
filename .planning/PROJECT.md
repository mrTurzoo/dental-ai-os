# Dental AI OS

## What This Is

Dental AI OS is a privacy-first, multi-tenant SaaS operating system for dental clinics built on a modern Next.js and Prisma foundation. It brings clinic settings, staff access, patient records, scheduling, treatment tracking, billing, auditability, and tightly constrained AI-assisted drafting into one clinic-scoped platform. The product is meant to support real operational workflows for dental teams while keeping clinician judgment, tenant isolation, and human review at the center.

## Core Value

Dental clinics can run their core operations inside one tenant-safe, role-restricted system without sacrificing privacy, traceability, or human control over AI-generated drafts.

## Requirements

### Validated

- [x] Phase 1 validated the Prisma and PostgreSQL foundation with explicit clinic tenancy from day one
- [x] Phase 1 validated Clinic Settings as the first clinic-facing module, including profile, hours, scheduling defaults, and billing defaults
- [x] Phase 2 validated clinic-scoped staff membership, MVP role assignment, and shared capability-based RBAC
- [x] Phase 3 validated a role-aware operational dashboard backed by real clinic-scoped data
- [x] Phase 4 validated clinic-scoped patient CRM lifecycle workflows with archive-only removal
- [x] Phase 5 validated appointment scheduling, lifecycle controls, clinic settings integration, and appointment audit redaction
- [x] Phase 6 validated clinic-scoped treatment tracking, locked workflow transitions, redacted treatment audit events, and human-authored operational draft notes
- [x] Phase 7 validated clinic-scoped billing records, Decimal financial calculations, restricted billing permissions, and redacted billing audit events
- [x] Phase 8 validated draft-only, human-reviewed AI assistance with minimized context, redacted AI audit events, status-tracked artifacts, and no operational writeback

### Active

- [ ] Treat audit logging as required infrastructure from the first sensitive workflow, even though the audit UI ships later
- [ ] Use demo and mock data only across development, seeding, tests, screenshots, and prompts

### Out of Scope

- Autonomous diagnosis, treatment planning, or clinical decision-making - prohibited by product and AI policy
- Real patient data ingestion in development or testing - violates the demo-only privacy rule
- Insurance clearinghouse, payment gateway, and accounting integrations - integration-heavy work intentionally deferred beyond MVP
- Patient self-service portals, online booking, and native mobile apps - not part of the first clinic-staff release
- Imaging, radiographs, CAD/CAM, and advanced clinical charting - outside the MVP's operational scope
- Multi-clinic enterprise rollups under a parent organization - explicitly excluded from the MVP tenant model

## Context

- The repository already exists as a clean Next.js App Router scaffold with Next.js `16.2.4`, React `19.2.4`, Tailwind CSS `4`, and TypeScript strict mode enabled.
- `AGENTS.md` is already present and establishes documentation-first gates, build order, and healthcare-adjacent privacy rules.
- The foundational docs in `docs/` are complete and aligned: `PRD.md`, `MVP_SCOPE.md`, `DATA_MODEL.md`, `SECURITY.md`, and `AI_POLICY.md`.
- Phase 1 is complete: the repo now has a tenant-safe Prisma 7 foundation, demo clinic bootstrap, owner-backed clinic context, and a server-rendered Clinic Settings module.
- Phases 2 through 8 are complete: staff RBAC, operational dashboard, patient CRM, appointments, treatments, billing, and AI draft assistance are validated with clinic-scoped access, redacted audit behavior, and human-controlled workflows.
- Current planning focus is Phase 9 Audit Log Experience, which should surface the audit history already captured across sensitive modules through a clinic-scoped read-only interface.
- The working tree started clean and git was already initialized with an initial commit.
- The product must treat each clinic as the tenant boundary and every clinic-owned record must carry `clinicId`.
- The first execution focus after project initialization is Prisma foundation plus Clinic Settings, not dashboard-first UI work.

## Constraints

- **Workflow**: Documentation-first implementation - core docs must stay authoritative before code changes
- **Build order**: Clinic settings, staff roles, dashboard, patient CRM, appointments, treatments, billing, AI assistant, audit logs - required by project policy
- **Tech stack**: Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, PostgreSQL, Prisma, and OpenAI API - preserve the established stack
- **Privacy**: Demo and mock data only - no real patient data in local databases, fixtures, prompts, tests, or screenshots
- **Security**: Multi-tenancy, RBAC, and least privilege are first-class requirements - not follow-up hardening work
- **Auditability**: Patient, appointment, treatment, billing, and AI actions must emit audit events when those modules are implemented
- **AI safety**: AI outputs must remain draft-only, human-reviewed, and non-diagnostic - autonomous care behavior is prohibited
- **Framework versioning**: Next.js guidance must be read from the local version-matched docs in `node_modules/next/dist/docs/` before framework-level implementation

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Treat each clinic as the primary tenant boundary | Tenant separation is a non-negotiable product and security rule | Validated in Phase 1 |
| Keep implementation documentation-driven | The repo explicitly blocks feature work that outruns product docs | Validated in Phase 1 |
| Start Phase 1 with Prisma foundation plus Clinic Settings | Downstream modules depend on tenant-aware schema and clinic defaults | Validated in Phase 1 |
| Delay dashboard work until after settings and RBAC foundations | Dashboard accuracy depends on trustworthy settings, roles, and domain data | - Pending |
| Capture audit events as infrastructure before the audit log UI phase | Sensitive operational actions must be traceable from the start | - Pending |
| Model permissions as clinic-scoped capabilities in code | Centralizing permissions avoids scattered role checks and supports least privilege | Validated in Phase 2 |
| Keep patient deletion non-destructive | Healthcare-adjacent records should preserve traceability and downstream linkage | Validated in Phase 4 |
| Keep appointment rescheduling as a schedule mutation, not a separate status | Avoids lifecycle ambiguity and preserves clear audit/status semantics | Validated in Phase 5 |
| Keep treatment workflows operational and workflow-locked | Phase 6 supports clinic treatment tracking without autonomous clinical planning, reopening, deletion, or billing automation | Validated in Phase 6 |
| Keep billing workflow financial but integration-light | Phase 7 supports billing records, Decimal totals, and aggregate payment state without payment gateways, insurance claims, refunds, write-offs, or AI billing behavior | Validated in Phase 7 |
| Keep AI assistance operational and draft-only | The product must never imply autonomous diagnosis or treatment authority | Validated in Phase 8 |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition**:
1. Requirements invalidated? -> Move to Out of Scope with reason
2. Requirements validated? -> Move to Validated with phase reference
3. New requirements emerged? -> Add to Active
4. Decisions to log? -> Add to Key Decisions
5. "What This Is" still accurate? -> Update if drifted

**After each milestone**:
1. Full review of all sections
2. Core Value check - still the right priority?
3. Audit Out of Scope - reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-27 after Phase 8 completion*
