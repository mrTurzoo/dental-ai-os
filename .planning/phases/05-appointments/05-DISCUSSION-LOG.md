# Phase 5: Appointments - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md - this log preserves the alternatives considered.

**Date:** 2026-04-26
**Phase:** 05-Appointments
**Areas discussed:** Schedule Views, Appointment Lifecycle, Booking And Rescheduling Rules, Roles And Audit Behavior

---

## Schedule Views

| Option | Description | Selected |
|--------|-------------|----------|
| Today-first agenda | Chronological list for today, with a near-term panel. Most useful for front-desk daily clinic operations. | Yes |
| Week view | Compact 7-day schedule grid. Familiar calendar pattern but heavier for MVP and mobile. | No |
| Split view | Today's agenda plus next 7 days grouped by date. Useful but risks duplicating the near-term panel with more layout complexity. | No |

**User's choice:** User delegated the decision to the agent: "choose answer which is useful for my app and tell me why and why not".
**Notes:** Selected today-first agenda because Dental AI OS is a clinic operations app where daily scheduling is the highest-frequency workflow. Week grid and broad split-calendar behavior are deferred to keep Phase 5 focused and dense.

### Grouping

| Option | Description | Selected |
|--------|-------------|----------|
| Time | Simplest receptionist workflow and most natural for today's schedule. | Yes |
| Assigned staff | Useful for clinical planning, but better as metadata or a later filter in MVP. | No |
| Chair or room | Useful when physical room flow becomes important, but too narrow as the primary MVP grouping. | No |

**User's choice:** Agent selected the useful MVP default.
**Notes:** Appointment rows should still show staff and chair or room when present.

### Appointment Detail Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Dedicated detail page | Stable URL and room for status, audit-friendly context, and future treatment or billing linkage. | Yes |
| Inline expanded row | Fast interaction but weaker for shareability, audit review, and growth. | No |
| No detail page yet | Lowest build effort but too thin for an operational appointment record. | No |

**User's choice:** Agent selected the useful MVP default.
**Notes:** Dedicated detail aligns with the existing patient detail pattern.

### Patient Detail Linkage

| Option | Description | Selected |
|--------|-------------|----------|
| Upcoming appointments only | Simple and useful, but misses recent context. | No |
| Upcoming plus recent appointment history | Best continuity for clinic staff from the patient record. | Yes |
| Link to full filtered schedule | Useful later, but depends on schedule filtering depth that is not required for MVP. | No |

**User's choice:** Agent selected the useful MVP default.
**Notes:** Patient detail should move from readiness copy to real upcoming and recent appointment panels after Phase 5 ships.

---

## Appointment Lifecycle

| Option | Description | Selected |
|--------|-------------|----------|
| Small operational status set | `SCHEDULED`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`, `NO_SHOW`. | Yes |
| Minimal status set | Only scheduled, completed, cancelled. Too little for real clinic flow. | No |
| Complex clinical status set | Adds treatment-like nuance too early. | No |

**User's choice:** Agent selected the useful MVP default.
**Notes:** Reschedule is an action that changes appointment times, not a durable appointment status.

---

## Booking And Rescheduling Rules

| Option | Description | Selected |
|--------|-------------|----------|
| Clinic-default-driven booking | Require active same-clinic patient, schedule times, short reason; default duration from settings; reject outside-hours appointments. | Yes |
| Freeform booking | Faster to implement but ignores Phase 1 scheduling defaults and creates messy data. | No |
| Full optimization and override workflow | More powerful but out of Phase 5 MVP scope. | No |

**User's choice:** Agent selected the useful MVP default.
**Notes:** Archived patients cannot receive new appointments. Optional assigned staff and chair or room should be same-clinic validated, and overlapping active appointments for the same staff member or room should be prevented when those fields are provided.

---

## Roles And Audit Behavior

| Option | Description | Selected |
|--------|-------------|----------|
| Narrow writes with broad operational reads | Owners and receptionists write appointments; dentists and assistants read schedule context. | Yes |
| Broad write access for clinical roles | Convenient, but weakens least-privilege defaults and overuses the current `appointments.write` capability. | No |
| New granular appointment capabilities | More precise, but expands RBAC complexity beyond Phase 5 unless planning finds it necessary. | No |

**User's choice:** Agent selected the useful MVP default.
**Notes:** Appointment actions should emit created, updated, rescheduled, cancelled, and status-changed audit events. Metadata should include changed field names and status tokens only, not patient names, reason text, notes, room names, or full snapshots.

---

## the agent's Discretion

- Agent selected the useful defaults for Phase 5 after the user delegated decision-making.
- Exact UI composition, route split, enum helper names, and validation copy remain planner discretion as long as the CONTEXT.md decisions are preserved.

## Deferred Ideas

- Full week or month calendar grid.
- Patient self-booking and online booking.
- Waitlist management and schedule optimization.
- Reminder messaging or production communications.
- Treatment workflow creation from appointments.
- Billing creation from appointments.
- AI-generated appointment drafts or follow-ups.
- Appointment audit browsing UI.
