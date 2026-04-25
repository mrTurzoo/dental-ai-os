# Phase 2: Staff Roles and RBAC - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-25
**Phase:** 2-staff-roles-and-rbac
**Areas discussed:** role scope, authorization model, staff page scope, invite scope, permission boundaries, membership lifecycle, audit coverage, out-of-scope boundaries

---

## Role Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Keep existing MVP roles | Use `CLINIC_OWNER`, `DENTIST`, `RECEPTIONIST`, `DENTAL_ASSISTANT`, and `BILLING_ADMIN` only | Yes |
| Add clinic admin now | Introduce a non-owner clinic admin role in Phase 2 for delegated staff management | |
| Defer role decisions | Keep role scope open and settle it during planning | |

**User's choice:** Keep the existing MVP roles only and do not add a separate clinic admin role in Phase 2.
**Notes:** This keeps the phase aligned with current docs and avoids expanding Phase 2 into delegated admin design work.

---

## Authorization Model

| Option | Description | Selected |
|--------|-------------|----------|
| Static capability mapping in code | Keep the `Role` enum in the database and map roles to capabilities in shared code | Yes |
| Database-backed permissions | Add stored capabilities or custom permission records in Phase 2 | |
| Inline role checks | Check roles ad hoc in pages and actions without a shared capability layer | |

**User's choice:** Use static code-based capability mapping, not a database-backed custom permissions system.
**Notes:** Shared authorization should be reusable across routes, server actions, and server-only DAL modules.

---

## Staff Roles Page Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Owner-only list and management page | `CLINIC_OWNER` can view and manage staff memberships through one narrow page | Yes |
| Shared read access for multiple roles | Let admins or operational roles read staff listings | |
| No UI in Phase 2 | Keep Phase 2 backend-only and defer the page | |

**User's choice:** The Staff Roles page should be `CLINIC_OWNER`-only in Phase 2 for both viewing and managing staff.
**Notes:** The page stays intentionally narrow and clinic-scoped rather than becoming a broad people directory.

---

## Membership Creation And Invite Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Direct create for demo/local only, no invite flow | Allow local staff creation while deferring production invite mechanics | Yes |
| Full invite workflow now | Build email, token, acceptance, resend, and expiry behavior in Phase 2 | |
| No creation path | Defer all new staff onboarding until a later phase | |

**User's choice:** Direct staff creation is allowed for demo, development, and local workflows only; `INVITED` may exist internally, but no invite email, token, acceptance, resend, or expiry flow should be built in Phase 2.
**Notes:** This satisfies the MVP boundary without pulling Phase 2 into auth-productization work.

---

## Permission Boundaries

| Option | Description | Selected |
|--------|-------------|----------|
| Owner manages staff; operational roles stay scoped | `CLINIC_OWNER` keeps staff-management authority, while downstream operational roles get narrower capabilities | Yes |
| Delegate staff management to a new admin role | Add a second management role with owner-like powers | |
| Keep permissions loosely defined | Delay exact capability boundaries until later phases | |

**User's choice:** Owner vs staff permissions stay explicit, with staff management reserved for `CLINIC_OWNER`.
**Notes:** Billing and AI review capabilities should still be modeled as narrower than general patient access so later phases inherit the restriction.

---

## Membership Lifecycle

| Option | Description | Selected |
|--------|-------------|----------|
| Create, update, deactivate, reactivate | Non-destructive membership lifecycle with reversible status changes | Yes |
| Add hard delete | Allow destructive removal of staff memberships | |
| Read-only lifecycle | Show staff but defer state changes | |

**User's choice:** Phase 2 includes create, role update, deactivate, and reactivate flows, but no destructive staff delete.
**Notes:** Lifecycle changes should use membership status transitions instead of record deletion.

---

## Audit Coverage

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal staff membership events | Audit create, role change, and status change with redacted metadata | Yes |
| Detailed audit payloads | Store rich staff profile content or full form snapshots | |
| Defer audit until later | Wait for the audit log UI phase to add these events | |

**User's choice:** Require minimal audit events for membership creation, role changes, and membership status changes.
**Notes:** Metadata should stay limited to changed field names, previous/new role, previous/new status, and correlation identifiers.

---

## Out Of Scope Boundary

| Option | Description | Selected |
|--------|-------------|----------|
| Keep Phase 2 narrow | Finish staff roles and RBAC only, and defer downstream modules and richer auth workflows | Yes |
| Pull in adjacent modules | Start dashboard or patient-related work because they depend on RBAC | |
| Expand into custom permissions | Add configurable permissions or enterprise admin features now | |

**User's choice:** Keep dashboard, patients, appointments, treatments, billing workflows, AI workflows, audit log UI, real invite mechanics, and custom permissions out of Phase 2.
**Notes:** Phase 2 is the authorization foundation, not the start of later product modules.

---

## the agent's Discretion

- Exact helper names and code organization for static capability mapping
- Exact DTO shapes for staff list data, provided the data remains minimal and clinic-scoped
- Exact visual composition for the owner-only Staff Roles page

## Deferred Ideas

- Real invite workflow with delivery, tokens, acceptance, resend, and expiry
- Delegated clinic admin role
- Database-backed custom permission system
- Cross-clinic staff switching within one session
- Downstream module work outside Staff Roles and RBAC
