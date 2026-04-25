# Phase 3: Operational Dashboard - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-25
**Phase:** 03-Operational Dashboard
**Areas discussed:** Role-Specific Dashboard Content, Real Data And Empty States, Dashboard Information Architecture, Permission And Navigation Behavior

---

## Role-Specific Dashboard Content

| Option | Description | Selected |
|--------|-------------|----------|
| Role-specific operational snapshot | Role-specific operational snapshot for each role, even if some sections are empty yet | Yes |
| Shared dashboard | Mostly one shared dashboard, with small role-specific visibility tweaks | |
| Owner-focused first | Owner-focused dashboard first; other roles get simpler access pages for now | |

**User's choice:** Role-specific operational snapshot for each role, even if some sections are empty yet.
**Notes:** Phase 3 should feel operational and role-aware without inventing data from modules that do not exist yet.

### Role Queue Priorities

| Option | Description | Selected |
|--------|-------------|----------|
| Workflow-mapped queues | Owner: clinic setup/staff/admin readiness; Dentist: clinical work readiness; Receptionist: schedule/patient intake readiness; Assistant: treatment support readiness; Billing Admin: billing readiness | Yes |
| Same categories sorted differently | All roles see the same queue categories, sorted differently | |
| Generic queues | Keep queues generic until later modules ship | |

**User's choice:** Role queue priorities should map to each role's real future workflow.
**Notes:** Owner sees clinic setup, staff, and admin readiness. Dentist sees clinical work readiness. Receptionist sees schedule and patient intake readiness. Assistant sees treatment support readiness. Billing Admin sees billing readiness.

---

## Real Data And Empty States

| Option | Description | Selected |
|--------|-------------|----------|
| Honest empty/readiness states | Show real zero/empty states only, with module readiness messaging; do not add synthetic placeholder metrics | Yes |
| Synthetic dashboard metrics | Add synthetic placeholder dashboard metrics for demo polish | |
| Hide unavailable sections | Hide sections entirely until their module ships | |

**User's choice:** Show real zero/empty states only, with module readiness messaging. Do not add synthetic placeholder metrics.
**Notes:** Dashboard should use existing clinic/staff/RBAC/audit-safe data and prepare navigation for future modules without fake patient, appointment, billing, treatment, or AI metrics.

### Counts Before Schemas Exist

| Option | Description | Selected |
|--------|-------------|----------|
| Count only real models | Use zero/null-safe summary fields only when a real model exists; otherwise expose readiness status instead of counts | Yes |
| Predefine all counts as zero | Predefine all counts in the dashboard contract as zeros now | |
| Omit missing modules from contract | Leave missing-module areas out of the data contract entirely | |

**User's choice:** Use zero/null-safe summary fields only when a real model exists. If the schema/model does not exist yet, expose readiness status instead of fake counts.
**Notes:** This keeps Phase 3 honest, clinic-scoped, role-aware, and implementation-safe.

---

## Dashboard Information Architecture

| Option | Description | Selected |
|--------|-------------|----------|
| Dense operations layout | Dense clinic operations layout: header, compact KPI row, role queues, module readiness/status panels | Yes |
| Minimal home screen | Clinic summary plus a few navigation tiles | |
| Heavier analytics | Heavier analytics dashboard with charts and trend areas | |

**User's choice:** Dense clinic operations layout: header, compact KPI row, role queues, module readiness/status panels.
**Notes:** The dashboard can feel operational without inventing patient, appointment, treatment, billing, or AI data before those modules exist.

### Module Readiness Panels

| Option | Description | Selected |
|--------|-------------|----------|
| Allowed areas only | Show module status panels only for allowed areas, using honest readiness/zero states | Yes |
| All roadmap modules | Show all roadmap modules as a launch checklist, regardless of role | |
| Current actions only | Avoid readiness panels and only show current available actions | |

**User's choice:** Show module status panels only for allowed areas, using honest readiness/zero states like "Patient CRM not started" or "0 active records" only when real models exist.
**Notes:** Module readiness should respect role permissions and avoid advertising unauthorized areas.

---

## Permission And Navigation Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Capability-visible only | Show only sections the role has capabilities for, with no disabled teasers | Yes |
| Disabled locked sections | Show disabled/locked sections so users understand what exists | |
| Owner all, non-owner queue only | Owners see all; non-owners see only their primary queue | |

**User's choice:** Show only sections the role has capabilities for, with no disabled teasers.
**Notes:** Role visibility should be driven by existing capabilities and avoid showing unavailable or unauthorized sections.

### Primary Navigation From Dashboard

| Option | Description | Selected |
|--------|-------------|----------|
| Working routes only | Link only to working routes now, such as Clinic Settings and Staff Roles when permitted; future modules appear as readiness text only | Yes |
| Coming-soon pages | Include future module links that land on "coming soon" pages | |
| Broader app shell | Build a broader app shell/sidebar now with all modules listed | |

**User's choice:** Link only to working routes now, such as Clinic Settings and Staff Roles when permitted. Future modules should appear as readiness text only, not clickable routes.
**Notes:** Future modules should not have clickable routes until their models and workflows exist.

---

## the agent's Discretion

- Exact dashboard DTO shape, provided it stays clinic-scoped, role-aware, minimal, and server-only.
- Exact wording for readiness and empty-state labels, provided it remains honest and operational.
- Exact UI component composition, provided it follows the dense light healthcare SaaS direction.

## Deferred Ideas

- Synthetic placeholder dashboard metrics - rejected for Phase 3.
- Coming-soon pages for unavailable modules - deferred unless explicitly planned later.
- Broader app shell/sidebar with all modules listed - deferred until navigation needs are backed by real routes.
- Predictive analytics, heavy charts, and complex drill-down reporting - excluded from MVP dashboard scope.
