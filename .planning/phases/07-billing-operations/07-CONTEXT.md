# Phase 7: Billing Operations - Context

**Gathered:** 2026-04-27
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 7 delivers clinic-scoped basic billing records, line items, totals, aggregate payment-state tracking, and tighter financial access control for authorized billing staff. Billing records must link to the current clinic and patient, and must also anchor to real operational context through a treatment or appointment.

This phase satisfies `BILL-01` through `BILL-03`: authorized billing staff can create billing records tied to clinic, patient, and appointment or treatment context; billing records track line items, totals, adjustments, payment state, and balance due with decimal accuracy; and billing visibility/editing remains narrower than general patient viewing. It does not add card processing, payment gateway integration, insurance claims, clearinghouse flows, refunds, write-offs, production accounting integrations, patient-facing invoices, or audit log browsing.

</domain>

<decisions>
## Implementation Decisions

### Billing Source Linkage
- **D-01:** A new billing record must be tied to an active same-clinic patient plus either a same-clinic treatment or same-clinic appointment. Do not allow loose patient-only billing records in Phase 7.
- **D-02:** Prefer treatment-linked billing as the primary workflow because treatments represent concrete billable clinical work. Appointment-linked billing is allowed as optional context when no treatment link exists yet.
- **D-03:** Enforce one billing record per treatment in MVP to avoid duplicate billing for the same treatment. Use line items inside that record for multiple charges.
- **D-04:** Appointment linkage is optional context. If a treatment is linked to an appointment, the billing record may preserve both links when they belong to the same clinic and patient.
- **D-05:** Billing should be created only from completed treatments and past or completed appointments. Avoid billing planned future work or in-progress work in Phase 7.
- **D-06:** Archived patients cannot receive new billing records. Existing billing records for archived patients remain readable to authorized billing roles for traceability.

### Invoice And Payment Lifecycle
- **D-07:** Use a small MVP billing status enum: `DRAFT`, `ISSUED`, `PARTIALLY_PAID`, `PAID`, and `VOID`.
- **D-08:** New billing records start as `DRAFT`.
- **D-09:** `DRAFT` records can edit source links, line items, record-level discount, tax, and bounded operational billing notes.
- **D-10:** `ISSUED` records can accept aggregate payment updates and limited administrative changes, but line-item edits should remain more restricted than draft edits.
- **D-11:** `PARTIALLY_PAID` records can accept additional aggregate payment updates until balance reaches zero.
- **D-12:** `PAID` and `VOID` are terminal in Phase 7. Do not add paid-record editing, reopen, refund, write-off, or correction workflows yet.
- **D-13:** Do not destructively delete billing records. Use `VOID` for records that should no longer count operationally while preserving auditability.
- **D-14:** Track aggregate `amountPaid` and `paidAt` only in Phase 7. Do not add payment transaction rows, gateway metadata, refunds, or tender details.

### Line Items And Calculations
- **D-15:** Every billing record requires at least one line item.
- **D-16:** Use Prisma `Decimal` fields for all financial values. Do not use JavaScript floating-point arithmetic as the source of truth for stored money values.
- **D-17:** Each line item stores `description`, `quantity`, `unitPrice`, `lineTotal`, and `sortOrder`. Compute `lineTotal` server-side from quantity and unit price.
- **D-18:** Store and compute record totals server-side: `subtotalAmount`, `discountAmount`, `taxAmount`, `totalAmount`, `amountPaid`, and `balanceDue`.
- **D-19:** Keep discount and tax as record-level Decimal amounts in MVP. Do not add per-line tax, per-line discount, tax-rate tables, or jurisdictional tax logic in Phase 7.
- **D-20:** Prevent `amountPaid` from exceeding `totalAmount`; when `amountPaid` is zero, balance equals total; when partial, status may become `PARTIALLY_PAID`; when balance is zero, status may become `PAID`.
- **D-21:** Use one MVP currency, `USD`, unless existing clinic settings explicitly provide a safer default. Multi-currency behavior is out of scope.
- **D-22:** Billing numbers should be unique per clinic and should use the existing clinic billing preferences, especially invoice prefix, where practical.

### Billing Surfaces And Permissions
- **D-23:** Add `/billing` as a compact operational billing list, not a card grid or broad accounting dashboard. The list should show billing number, patient, source context, status, total, amount paid, balance due, issued date, and updated date.
- **D-24:** Add dedicated billing creation, detail, and edit/payment-update pages so each billing record has a stable audit-friendly surface.
- **D-25:** Patient detail should replace the Phase 4 billing readiness panel with real active/recent billing context only when the current role has `billing.read`. Roles without billing access should not see financial billing details or disabled billing teasers.
- **D-26:** Treatment detail should show linked billing context and a create-billing path when the user has `billing.write`, the treatment is completed, and no MVP billing record already exists for that treatment.
- **D-27:** Appointment detail may show linked billing context and a create-billing path when the user has `billing.write` and the appointment is past or completed, especially when no treatment link exists.
- **D-28:** Dashboard billing readiness should become available only for roles with `billing.read` or `billing.write`; do not expose financial counts to roles without billing access.
- **D-29:** Preserve the existing capability posture: clinic owners and billing admins can read/write billing; billing admins can read patient context through `patients.read`; dentists, receptionists, and dental assistants do not receive billing visibility by default.
- **D-30:** Billing actions must emit audit events for created, updated, issued, payment-updated, paid, and voided actions.
- **D-31:** Billing audit metadata must stay minimal and redacted: changed field names, previous/new status tokens, and safe correlation identifiers only. Do not store patient names, line-item descriptions, prices, totals, notes, payment amounts, or full before/after snapshots in audit metadata.

### the agent's Discretion
- Exact Prisma relation names and index names, as long as every billing-owned record has `clinicId`, same-clinic validation, Decimal money fields, and a clinic-unique billing number.
- Exact status transition helper names and validation module layout, as long as the selected lifecycle semantics remain intact.
- Exact route/component breakdown, as long as billing uses dedicated list/create/detail/edit surfaces and remains compact, light, operational, responsive, and consistent with Patients, Appointments, and Treatments.
- Exact bounded lengths for line-item descriptions and billing notes, as long as free text stays operational and is never copied into audit metadata.
- Exact due-date implementation, as long as issued billing records respect clinic billing preferences where practical and do not introduce payment-processing behavior.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase And Requirement Sources
- `.planning/ROADMAP.md` - Phase 7 goal, success criteria, and plan breakdown for Billing Operations.
- `.planning/REQUIREMENTS.md` - Authoritative definitions for `BILL-01` through `BILL-03`.
- `.planning/PROJECT.md` - Active product constraints, build order, tenant boundary, privacy, and audit decisions.
- `.planning/STATE.md` - Current project position and carry-forward notes from completed phases.
- `.planning/phases/01-foundation-and-clinic-settings/01-CONTEXT.md` - Locked tenant, clinic settings, billing preferences, demo seed, and audit foundation decisions.
- `.planning/phases/02-staff-roles-and-rbac/02-CONTEXT.md` - Locked role model, static capability mapping, and narrower billing permission decisions.
- `.planning/phases/03-operational-dashboard/03-CONTEXT.md` - Locked dashboard decisions about honest real data, readiness panels, and working-route-only navigation.
- `.planning/phases/04-patient-crm/04-CONTEXT.md` - Locked patient lifecycle, archive behavior, patient detail linkage expectations, and patient audit redaction rules.
- `.planning/phases/05-appointments/05-CONTEXT.md` - Locked appointment lifecycle, appointment detail pattern, appointment/patient linkage behavior, and appointment audit redaction rules.
- `.planning/phases/06-treatments/06-CONTEXT.md` - Locked treatment workflow, terminal completed/cancelled handling, treatment linkage expectations, and treatment audit redaction rules.

### Product, Data, Security, And AI Docs
- `docs/PRD.md` - Billing workflow, billing/admin staff needs, charge/payment status tracking, and auditability expectations.
- `docs/MVP_SCOPE.md` - Billing inclusion/exclusion boundaries and module exit condition.
- `docs/DATA_MODEL.md` - `BillingRecord`, `BillingLineItem`, Decimal money guidance, clinic-owned record rules, relationships, indexes, RBAC capabilities, and audit event structure.
- `docs/SECURITY.md` - Billing data sensitivity, tenant isolation, RBAC, least privilege, audit logging, demo-data, and logging rules.
- `docs/AI_POLICY.md` - AI remains out of scope until Phase 8; billing data must not be sent to AI systems in Phase 7.
- `AGENTS.md` - Documentation-first gate, required module order, UI/UX direction, and multi-tenant implementation rules.

### Existing Foundation Code
- `prisma/schema.prisma` - Current schema with `Clinic`, `ClinicSettings`, `Patient`, `Appointment`, `Treatment`, `StaffMembership`, and `AuditLog` that Phase 7 must extend with `BillingRecord` and `BillingLineItem`.
- `prisma/seed.ts` - Current synthetic seed pattern and clinic billing preferences that Phase 7 should extend with demo-only billing records.
- `src/lib/auth/current-clinic.ts` - Existing `ACTIVE` membership-backed clinic context resolution.
- `src/lib/auth/capabilities.ts` - Existing `billing.read` and `billing.write` capability definitions.
- `src/lib/auth/require-capability.ts` - Shared capability guard for billing DAL functions and mutations.
- `src/lib/audit/audit-log.ts` - Existing minimal audit writer and metadata sanitization constraints.
- `src/lib/patients/patients.ts` - Existing server-only DAL pattern for clinic-scoped patient validation and DTOs.
- `src/lib/appointments/appointments.ts` - Existing same-clinic appointment, patient, staff, list/detail, and linked-history patterns.
- `src/lib/treatments/treatments.ts` - Existing same-clinic treatment validation, terminal-state handling, linked-history panels, and mutation result patterns.
- `src/app/treatments/actions.ts` - Existing Server Action pattern for mutation, audit write, path revalidation, and redirect notices.
- `src/app/patients/[id]/page.tsx` - Current patient detail billing readiness panel that should become permission-aware real billing context after Phase 7.
- `src/app/treatments/[id]/page.tsx` - Treatment detail surface that should show linked billing context and create-billing affordances after Phase 7.
- `src/app/appointments/[id]/page.tsx` - Appointment detail surface that may show linked billing context and create-billing affordances after Phase 7.
- `src/lib/dashboard/dashboard-overview.ts` - Current dashboard readiness and quick-action contracts that should reflect Billing availability after implementation.

### Next.js Version-Matched Guidance
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching guidance for App Router.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, server-only, authorization, DTO, and mutation security guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - Current Next.js authorization guidance for pages and Server Actions.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/auth/capabilities.ts`: Already defines `billing.read` and `billing.write`; owners have all capabilities, billing admins can read patients and read/write billing, and dentists/receptionists/assistants currently do not have billing access.
- `src/lib/auth/require-capability.ts`: Provides the shared server-only guard billing list/detail/mutation DAL functions should use.
- `src/lib/audit/audit-log.ts`: Provides a clinic-scoped audit writer with whitelisted metadata. Billing audit events must reuse this minimal pattern and may require extending safe metadata only with non-sensitive tokens if needed.
- `src/lib/patients/patients.ts`: Demonstrates current patient access, active/archive validation, clinic filtering, and minimal DTO style.
- `src/lib/appointments/appointments.ts`: Demonstrates same-clinic validation across patient, appointment, staff, schedule records, and linked patient-history panels.
- `src/lib/treatments/treatments.ts`: Demonstrates same-clinic validation across patient, appointment, treatment, and staff records plus terminal workflow enforcement and linked patient-history panels.
- `src/app/treatments/actions.ts`: Demonstrates Server Action orchestration with validation, domain mutation calls, audit logging, `revalidatePath`, and redirects.
- `src/app/patients/page.tsx`, `src/app/appointments/page.tsx`, and `src/app/treatments/page.tsx`: Provide compact table/list UI patterns for the billing list.
- `src/app/patients/[id]/page.tsx`: Contains a Billing readiness panel ready to be replaced with real permission-aware billing panels.

### Established Patterns
- Data access stays server-only, DAL-oriented, and capability-checked rather than querying Prisma directly from presentation components.
- Mutations validate input at the boundary with strict Zod schemas and return minimal safe mutation results for audit orchestration.
- Audit logs store action/entity IDs, safe summaries, changed field names, and status tokens only. Do not log billing financial amounts, line-item descriptions, patient names, notes, or full snapshots.
- UI is currently server-rendered, light healthcare SaaS, compact, responsive, and operational. Phase 7 should continue that style and avoid accounting-suite complexity.
- Dashboard quick actions and readiness items only link to working routes once billing routes and models exist.

### Integration Points
- `prisma/schema.prisma`: Add `BillingRecord`, `BillingLineItem`, `BillingStatus`, relations to clinic/patient/appointment/treatment, Decimal money fields, issued/paid timestamps, and clinic-scoped indexes.
- `prisma/seed.ts`: Add clearly synthetic billing records scoped to the demo clinic and existing demo patients/treatments/appointments.
- `src/lib/billing/`: Suggested home for billing DAL/query/mutation services and money calculation helpers.
- `src/lib/billing/lifecycle.ts`: Suggested home for billing status transition helpers.
- `src/lib/validations/billing.ts`: Suggested home for strict billing create/update/status/payment schemas.
- `src/app/billing/page.tsx`: Compact billing list route.
- `src/app/billing/new/page.tsx`: Dedicated billing creation route.
- `src/app/billing/[id]/page.tsx`: Dedicated billing detail route.
- `src/app/billing/[id]/edit/page.tsx`: Dedicated draft edit route.
- `src/app/billing/[id]/payment/page.tsx`: Optional dedicated payment update route if planner prefers a separate surface.
- `src/app/billing/actions.ts`: Suggested home for thin billing Server Actions that call DAL services, write audit events, revalidate paths, and redirect.
- `src/app/patients/[id]/page.tsx`: Replace billing readiness copy with real active/recent billing panels for `billing.read`.
- `src/app/treatments/[id]/page.tsx`: Add linked billing context and create-billing affordance for permitted roles.
- `src/app/appointments/[id]/page.tsx`: Add linked billing context and create-billing affordance for permitted roles.
- `src/lib/dashboard/dashboard-overview.ts`: Update Billing readiness and quick actions after the module ships.

</code_context>

<specifics>
## Specific Ideas

- The useful MVP path is invoice-like billing, not payment processing or accounting integration.
- Billing records should feel financially careful: Decimal math, server-side calculation, auditability, and conservative source eligibility.
- Treatment-linked billing is the main path because completed treatments represent concrete billable work.
- Appointment-linked billing remains available for basic visit charges when there is no treatment record yet.
- Billing visibility should disappear entirely for roles without billing permissions instead of showing disabled financial teasers.

</specifics>

<deferred>
## Deferred Ideas

- Card processing, payment gateway integration, tender details, and gateway metadata - out of MVP scope.
- Insurance claims, clearinghouse workflows, claim statuses, CDT mapping, denial workflows, and claim-ready submission flows - future revenue/integrations work.
- Refunds, write-offs, payment transaction ledger, adjustment history rows, and correction/reopen workflows - future financial hardening after MVP billing is stable.
- Patient-facing invoices, portals, online payment links, email/SMS invoice sending, and production communication automation - future patient/self-service or communications phases.
- Multi-currency support, jurisdictional tax tables, per-line tax rules, and accounting exports - future operational expansion.
- Billing audit log browsing and filtering UI - Phase 9.
- AI-generated billing summaries, collection drafts, or financial suggestions - Phase 8 only if policy-compliant and human-reviewed.

</deferred>

---

*Phase: 07-billing-operations*
*Context gathered: 2026-04-27*
