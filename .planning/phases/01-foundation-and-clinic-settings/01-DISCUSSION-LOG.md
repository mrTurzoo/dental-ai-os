# Phase 1: Foundation and Clinic Settings - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered and the final boundary choices.

**Date:** 2026-04-25T05:34:29.6437445+06:00
**Phase:** 01-foundation-and-clinic-settings
**Areas discussed:** phase boundary, naming, authorization scope, module exclusions

---

## Phase Boundary

| Option | Description | Selected |
|--------|-------------|----------|
| Backend-only foundation | Stop after Prisma, schema, seeds, and auth groundwork | |
| Foundation plus small Clinic Settings UI | Build the backend foundation and finish with a narrow settings module UI | ✓ |

**User's choice:** Keep Phase 1 as Foundation plus a small Clinic Settings UI.
**Notes:** Phase 1 should satisfy only `FND-01` through `FND-04` and `CLN-01` through `CLN-05`.

---

## Membership Model Naming

| Option | Description | Selected |
|--------|-------------|----------|
| `ClinicMember` | Use a new membership model name for clinic access | |
| `StaffMembership` | Keep the naming already established in the docs and data model | ✓ |

**User's choice:** Use `StaffMembership` naming, not `ClinicMember`.
**Notes:** Downstream plans and schema work should preserve this naming consistently.

---

## Authorization Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Full RBAC in Phase 1 | Add broader role and capability behavior plus staff management now | |
| Minimal owner-only settings authorization | Include only the current-clinic resolution and owner-only access needed for Clinic Settings | ✓ |

**User's choice:** Include current clinic resolution and owner-only authorization for Clinic Settings in Phase 1.
**Notes:** Full staff management, invites, and capability-based RBAC UI remain out of scope for this phase.

---

## In-Scope Foundation Entities

| Option | Description | Selected |
|--------|-------------|----------|
| Narrow data foundation | Limit schema to clinic and settings only | |
| Foundation set for Phase 1 | Include Prisma foundation, `Clinic`, `ClinicSettings`, `User`, `StaffMembership`, `Role`, `MembershipStatus`, `AuditLog`, and demo seed data | ✓ |

**User's choice:** Include Prisma foundation, Clinic, ClinicSettings, User, StaffMembership, Role enum, MembershipStatus enum, AuditLog, demo seed data, current clinic resolution, owner-only authorization for Clinic Settings, and a simple Clinic Settings UI.
**Notes:** This is the full Phase 1 boundary for planning.

---

## Explicit Exclusions

| Option | Description | Selected |
|--------|-------------|----------|
| Pull forward later modules | Start broader operational modules early | |
| Keep later modules deferred | Leave staff management, invites, dashboard, patients, appointments, treatments, billing workflows, AI assistant, and later audit UI out of Phase 1 | ✓ |

**User's choice:** Keep full staff management, invites, capability-based RBAC UI, dashboard, patients, billing, appointments, treatments, and AI assistant out of Phase 1.
**Notes:** Audit log viewing also remains a later-phase concern even though `AuditLog` exists as a foundation model.

---

## the agent's Discretion

- Exact Prisma/PostgreSQL modeling details within the documented constraints
- Exact implementation structure for DAL, auth helpers, and thin Server Actions
- Exact component composition for the small Clinic Settings UI

## Deferred Ideas

- Full staff management and invite flows
- Shared capability-based RBAC system and UI
- Dashboard and downstream operational modules
- Audit log viewer
