# Phase 9: Audit Log Experience - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-27
**Phase:** 09-audit-log-experience
**Areas discussed:** Audit Visibility Roles, Event Scope And Coverage, Filtering Experience, Redacted Row And Detail Content

---

## Audit Visibility Roles

| Option | Description | Selected |
|--------|-------------|----------|
| Clinic owner only | Tightest privacy posture. Matches the current `audit.read` capability mapping and keeps audit visibility administrative. | Yes |
| Clinic owner + billing admin | Useful for financial troubleshooting, but billing admins would see cross-module audit summaries unless scoped filtering rules are added. | No |
| Clinic owner + dentists | Useful for clinical accountability, but expands access to operational history more broadly. | No |
| Role-scoped audit views | Owners see all audit events; other roles see only events for modules they can already read. More nuanced and more implementation work. | No |

**User's choice:** Clinic owner only.
**Notes:** User selected option 1. This keeps Phase 9 aligned with the existing `audit.read` posture.

---

## Event Scope And Coverage

| Option | Description | Selected |
|--------|-------------|----------|
| Required sensitive modules only | Show patient, appointment, treatment, billing, and AI events. Maps exactly to `AUD-01`. | No |
| All captured audit events | Include staff membership and clinic settings events too. More complete owner view, but broader than the Phase 9 requirement. | No |
| Required modules by default, optional system/admin filter | Default to required modules; allow owner to switch on staff/settings events via a module filter. | Yes |

**User's choice:** User asked the agent to select recommended choices for the remaining areas.
**Notes:** Recommendation locked: required sensitive modules are the default scope, with optional system/admin filtering for already-captured staff/settings events.

---

## Filtering Experience

| Option | Description | Selected |
|--------|-------------|----------|
| Minimal filters | Module/entity type and date range only. Simple, but too weak for investigation. | No |
| Full MVP filters | Actor, module/entity type, action, entity ID, and date range. Satisfies `AUD-03` without adding export or analytics scope. | Yes |
| Advanced audit console | Adds saved filters, pagination controls, bulk export, and analytics. Too broad for MVP Phase 9. | No |

**User's choice:** User asked the agent to select recommended choices for the remaining areas.
**Notes:** Recommendation locked: server-rendered GET filters on `/audit`, newest-first results, bounded result limit, no hidden date cutoff by default.

---

## Redacted Row And Detail Content

| Option | Description | Selected |
|--------|-------------|----------|
| Summary-only rows | Safest, but underuses already sanitized metadata and makes investigation harder. | No |
| Rows plus safe token details | Shows summary, actor label, entity/action/time, and whitelisted metadata tokens only. | Yes |
| Raw metadata JSON/details | Maximum detail, but risks leaking sensitive or arbitrary payloads. | No |

**User's choice:** User asked the agent to select recommended choices for the remaining areas.
**Notes:** Recommendation locked: compact read-only list with safe inline details; never dump arbitrary JSON, raw payloads, record snapshots, prompts, outputs, notes, financial values, or patient-sensitive text.

---

## the agent's Discretion

- Exact route/component breakdown inside `/audit`.
- Exact filter labels and date input shape.
- Exact safe metadata display, as long as it is restricted to whitelisted token-like fields.
- Exact static verifier implementation details.

## Deferred Ideas

- Export to CSV/PDF, SIEM forwarding, webhook delivery, and compliance report generation.
- Audit event retention policy management, event signing, tamper-evidence, and immutable storage hardening.
- Role-scoped audit views for non-owner users.
- Audit analytics, charts, anomaly detection, and operational risk scoring.
- Editing, deleting, annotating, or suppressing audit events.
