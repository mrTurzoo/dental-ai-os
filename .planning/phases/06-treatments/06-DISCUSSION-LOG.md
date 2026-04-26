# Phase 6: Treatments - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md. This log preserves the alternatives considered and the rationale for useful defaults.

**Date:** 2026-04-27
**Phase:** 06-Treatments
**Mode:** user delegated useful-default choices
**Areas discussed:** Treatment Workflow States, Treatment Record Shape, Clinical Surfaces, Notes/Permissions/Audit

---

## Delegation Note

The user asked the agent to choose the answers that are useful for the app and explain why and why not. The selected defaults favor the current Dental AI OS shape: compact operational workflows, tenant-safe records, RBAC, auditability, and no drift into autonomous clinical decision-making or deep charting.

---

## Treatment Workflow States

| Option | Description | Selected |
|--------|-------------|----------|
| Small lifecycle: `PLANNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` | Simple clinical operations state machine with completed/cancelled terminal behavior. | yes |
| Larger lifecycle with `PROPOSED`, `APPROVED`, `ON_HOLD`, `DEFERRED`, correction states | More expressive treatment planning and case-management model. | no |
| Appointment-derived status only | Infer treatment state from appointment lifecycle. | no |

**Why this is useful:** A small treatment lifecycle gives dentists and assistants enough structure to track work and gives billing a clean future anchor for completed treatments.

**Why not the alternatives:** A larger lifecycle starts to look like treatment planning, approval, or deep clinical case management, which is outside MVP and easier to get wrong. Appointment-derived status is too weak because treatments can exist without appointments and may outlive one visit.

---

## Treatment Record Shape

| Option | Description | Selected |
|--------|-------------|----------|
| Operational treatment record with required patient/title/status and optional appointment, clinical staff, code, summary, draft notes | Matches documented data model and Phase 6 scope. | yes |
| Full dental procedure/charting model with tooth/surface details and procedure library | Rich clinical charting. | no |
| Note-only treatment records | Minimal free-text record with little structure. | no |

**Why this is useful:** The selected shape is structured enough for search, status tracking, patient detail panels, appointment linkage, and later billing linkage while keeping free text bounded.

**Why not the alternatives:** Full charting is outside MVP and would pull in clinical complexity, specialty rules, and likely compliance risk. Note-only records would be faster but too vague for billing, audit, status transitions, and reliable clinic operations.

---

## Clinical Surfaces

| Option | Description | Selected |
|--------|-------------|----------|
| Compact `/treatments` operational list plus dedicated create/detail/edit pages, with patient and appointment detail panels | Mirrors Patient CRM and Appointments patterns. | yes |
| Patient-only embedded treatment workflow | Treatments only managed from patient detail. | no |
| Appointment-first treatment workflow | Treatments only managed from appointment detail. | no |
| Card grid or rich clinical chart workspace | More visual but less dense and less aligned with current app. | no |

**Why this is useful:** A list plus detail pages gives the module a stable home, supports clinical work queues, and keeps patient/appointment pages useful without making them carry the whole treatment workflow.

**Why not the alternatives:** Patient-only management hides treatment queues from clinical staff. Appointment-only management fails for treatments created outside a specific visit. A card grid or charting workspace would feel less operational and would exceed the compact SaaS pattern already validated.

---

## Notes, Permissions, And Audit

| Option | Description | Selected |
|--------|-------------|----------|
| Human-authored bounded draft notes, clinical-role write access, minimal redacted audit metadata | Fits privacy, AI policy, and existing capability map. | yes |
| AI-generated treatment notes in Phase 6 | Generate clinical-adjacent notes before AI assistant phase. | no |
| Broad receptionist or billing-admin treatment access | Let front desk or billing users view treatment records directly. | no |
| Store note/title/code values in audit metadata | Increase audit detail. | no |

**Why this is useful:** Dentists and assistants can document operational progress while the app preserves least privilege and avoids leaking sensitive note content into logs.

**Why not the alternatives:** AI-generated treatment notes belong in Phase 8 and require human-review policy scaffolding. Receptionist and billing-admin treatment access is broader than current least-privilege needs. Storing text content in audit logs creates a secondary sensitive-data exposure path.

---

## the agent's Discretion

- Exact validation lengths for treatment text fields.
- Exact page/component split for the compact treatment UI.
- Exact Prisma relation names and index names.
- Exact empty-state copy, as long as it stays operational and does not imply clinical advice or AI behavior.

## Deferred Ideas

- Odontogram, tooth-surface charting, perio charting, imaging, radiographs, and specialty clinical charting.
- Procedure catalog, insurance CDT mapping, billing automation, and claim-ready coding rules.
- AI-generated treatment notes, visit summaries, or treatment-plan assistance.
- Reopen/correction workflows for completed or cancelled treatments.
- Patient-facing treatment plans, approvals, portals, or communication flows.
