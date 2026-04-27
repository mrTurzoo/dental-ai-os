# Roadmap: Dental AI OS

## Overview

This roadmap builds Dental AI OS as a disciplined, privacy-first clinic operations platform instead of a dashboard demo. The sequence starts with tenant-aware Prisma foundation and Clinic Settings, establishes staff roles and RBAC before any broad operational workflows, then moves through the core clinic modules in the required order so every later phase inherits real data, trustworthy permissions, and audit-ready foundations.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions if priorities change later

- [x] **Phase 1: Foundation and Clinic Settings** - Establish tenant-safe Prisma foundation and the first clinic-facing module
- [x] **Phase 2: Staff Roles and RBAC** - Add clinic membership, role assignment, and shared authorization enforcement
- [x] **Phase 3: Operational Dashboard** - Deliver role-aware clinic overview screens backed by real data
- [x] **Phase 4: Patient CRM** - Build clinic-scoped patient lifecycle and search workflows
- [x] **Phase 5: Appointments** - Add scheduling, status changes, and clinic-aware schedule views
- [x] **Phase 6: Treatments** - Ship treatment tracking and operational note workflows for clinical staff
- [x] **Phase 7: Billing Operations** - Add billing records, line items, totals, and tighter financial permissions
- [x] **Phase 8: AI Draft Assistant** - Introduce narrow, draft-only, human-reviewed AI assistance
- [x] **Phase 9: Audit Log Experience** - Surface the audit history already being captured across sensitive modules

## Phase Details

### Phase 1: Foundation and Clinic Settings
**Goal**: Establish PostgreSQL and Prisma foundations, encode clinic tenancy in the schema, and ship Clinic Settings as the first working module.
**Depends on**: Nothing (first phase)
**Requirements**: FND-01, FND-02, FND-03, FND-04, CLN-01, CLN-02, CLN-03, CLN-04, CLN-05
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Clinic, clinic settings, and other immediate foundation models are represented in Prisma with explicit `clinicId` rules where required.
2. Synthetic local seed data can create a believable demo clinic environment without using real patient information.
3. Authorized clinic owners can view and update clinic profile, business hours, scheduling defaults, and billing defaults.
4. Phase 1 decisions document how clinic context is resolved before later staff-facing modules expand.
**Plans**: 4 plans

Plans:
- [x] 01-01: Add PostgreSQL and Prisma foundation with tenant-aware base schema
- [x] 01-02: Model clinic and clinic settings domain services plus validation rules
- [x] 01-03: Create synthetic seed data and clinic-context plumbing for future membership-aware auth
- [x] 01-04: Build clinic settings UI, server actions, and verification checks

### Phase 2: Staff Roles and RBAC
**Goal**: Introduce clinic memberships, role assignment, and shared capability-based authorization across routes and actions.
**Depends on**: Phase 1
**Requirements**: STAF-01, STAF-02, STAF-03, STAF-04, STAF-05
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Clinic owners can create or invite staff memberships and assign MVP roles.
2. Missing, inactive, or unauthorized memberships are denied consistently across pages and server actions.
3. Shared capability checks exist so downstream modules do not duplicate ad hoc role logic.
4. Billing and AI review permissions are demonstrably narrower than general patient access.
**Plans**: 4 plans

Plans:
- [x] 02-01: Add membership schema, role enums, and clinic-scoped identity relationships
- [x] 02-02: Implement capability mapping and shared authorization guards
- [x] 02-03: Build staff membership management flows and role assignment UI
- [x] 02-04: Verify RBAC behavior across navigation, queries, and mutations

### Phase 3: Operational Dashboard
**Goal**: Deliver a role-aware dashboard that reflects real clinic data without outrunning the underlying workflows.
**Depends on**: Phase 2
**Requirements**: DASH-01, DASH-02, DASH-03
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Signed-in staff land on a clinic-scoped dashboard rather than generic starter content.
2. Dashboard cards and lists differ by role and show relevant next work.
3. Summary counts are derived from real clinic-scoped records, not placeholder values.
**Plans**: 3 plans

Plans:
- [x] 03-01-PLAN.md - Build dashboard query layer and role-aware summary contracts
- [x] 03-02-PLAN.md - Implement responsive operational dashboard UI
- [x] 03-03-PLAN.md - Validate dashboard data accuracy, empty states, and permission behavior

### Phase 4: Patient CRM
**Goal**: Create the clinic-scoped patient lifecycle foundation used by later operational modules.
**Depends on**: Phase 3
**Requirements**: PAT-01, PAT-02, PAT-03, PAT-04, PAT-05
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Authorized staff can create, search, view, update, and archive patients within their clinic.
2. Patient lists and detail views remain clinic-scoped and permission-aware.
3. Patient records use structured demo-only data and avoid destructive deletion.
4. Patient workflows are ready to support appointments, treatments, billing, and AI linkage.
**Plans**: 4 plans

Plans:
- [x] 04-01-PLAN.md - Extend Prisma schema and services for patient records and archive state
- [x] 04-02-PLAN.md - Build patient list, search, and detail routes
- [x] 04-03-PLAN.md - Implement patient create and edit flows with validation
- [x] 04-04-PLAN.md - Verify archive behavior, tenant isolation, and downstream linkage readiness

### Phase 5: Appointments
**Goal**: Add clinic scheduling workflows tied to patients and clinic defaults.
**Depends on**: Phase 4
**Requirements**: APT-01, APT-02, APT-03, APT-04
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Authorized staff can create, reschedule, cancel, and update clinic appointments.
2. Schedule views show daily and near-term appointments for the current clinic only.
3. Appointment workflows validate patient and clinic ownership before saving changes.
4. Scheduling behavior can read clinic business hours and default slot settings from Phase 1.
**Plans**: 4 plans

Plans:
- [x] 05-01-PLAN.md - Add appointment schema, statuses, and same-clinic validation rules
- [x] 05-02-PLAN.md - Build appointment create and update workflows
- [x] 05-03-PLAN.md - Implement clinic schedule views and near-term queues
- [x] 05-04-PLAN.md - Verify appointment lifecycle, permissions, and settings integration

### Phase 6: Treatments
**Goal**: Provide treatment records and status tracking for authorized clinical staff.
**Depends on**: Phase 5
**Requirements**: TRT-01, TRT-02, TRT-03, TRT-04
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Authorized clinical staff can create and update treatment records for clinic patients.
2. Treatment records can link to appointments and assigned staff where relevant.
3. Treatment status changes follow valid workflow rules and remain role-restricted.
4. Treatment notes are clearly operational drafts and do not imply autonomous clinical advice.
**Plans**: 4 plans

Plans:
- [x] 06-01-PLAN.md - Add treatment schema, relations, seed data, lifecycle helpers, validation schemas, and server-only DAL foundations
- [x] 06-02-PLAN.md - Build treatment list/detail UI and patient, appointment, and dashboard read integrations
- [x] 06-03-PLAN.md - Implement treatment create, edit, assignment, note, and status Server Action flows
- [x] 06-04-PLAN.md - Verify treatment RBAC, workflow transitions, terminal handling, audit redaction, note language, and smoke instructions

### Phase 7: Billing Operations
**Goal**: Add basic billing records and payment-state tracking with tighter financial access control.
**Depends on**: Phase 6
**Requirements**: BILL-01, BILL-02, BILL-03
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Authorized billing staff can create billing records tied to clinic, patient, and treatment or appointment context.
2. Billing records store line items, totals, adjustments, and balances with decimal accuracy.
3. Billing read and write access is narrower than general patient viewing where required.
**Plans**: 4 plans

Plans:
- [x] 07-01-PLAN.md - Add billing schema, Decimal calculation helpers, lifecycle contracts, validation schemas, and synthetic seed data
- [x] 07-02-PLAN.md - Build billing DAL mutations, audited Server Actions, and create/edit/payment workflow pages
- [x] 07-03-PLAN.md - Implement restricted billing list/detail views plus patient, treatment, appointment, and dashboard integrations
- [x] 07-04-PLAN.md - Verify billing calculation accuracy, permissions, audit redaction, workflow linkage, and forbidden scope

### Phase 8: AI Draft Assistant
**Goal**: Introduce safe, draft-only AI assistance that never bypasses human review.
**Depends on**: Phase 7
**Requirements**: AI-01, AI-02, AI-03, AI-04
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Authorized staff can request AI-generated drafts using minimized, synthetic, non-sensitive context.
2. Every AI output is labeled draft-only and can be reviewed, approved, rejected, or discarded by an authorized human.
3. Stored AI artifacts capture sanitized provenance and status transitions without unsafe payload retention.
4. The AI feature set stays clearly operational and non-diagnostic in UX and implementation.
**Plans**: 4 plans

Plans:
- [x] 08-01: Add AI artifact schema, statuses, and sanitized request contracts
- [x] 08-02: Implement AI request service and bounded prompt construction
- [x] 08-03: Build review UI and approval or rejection flows
- [x] 08-04: Verify policy compliance, provenance, and permission boundaries

### Phase 9: Audit Log Experience
**Goal**: Surface the audit trail already captured across sensitive modules through a clinic-scoped read-only interface.
**Depends on**: Phase 8
**Requirements**: AUD-01, AUD-02, AUD-03, AUD-04
**UI hint**: yes
**Success Criteria** (what must be TRUE):
1. Patient, appointment, treatment, billing, and AI actions have stored clinic-scoped audit events available for review.
2. Authorized users can filter audit entries by actor, module, entity, action, and date.
3. Audit summaries remain minimal and redacted while still supporting investigation.
**Plans**: 3 plans

Plans:
- [x] 09-01-PLAN.md - Finalize shared audit event contracts and backstop coverage gaps
- [x] 09-02-PLAN.md - Build read-only audit log queries, filters, list views, and dashboard access
- [x] 09-03-PLAN.md - Verify audit visibility, redaction rules, clinic-scoped access, and read-only behavior

**Wave 1**
- [x] 09-01-PLAN.md - Audit contracts and coverage backstop

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 09-02-PLAN.md - Audit read DAL, UI, and dashboard integration

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 09-03-PLAN.md - Static verifier and validation evidence

Cross-cutting constraints:
- Enforce `audit.read` in server-only data access, not only in UI visibility.
- Filter all audit reads and filter-option queries by current clinic `clinicId`.
- Display only redacted summaries and explicit safe metadata tokens.
- Keep the audit surface read-only with no export, edit, delete, SIEM, webhook, retention, or analytics behavior.

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation and Clinic Settings | 4/4 | Complete | 2026-04-25 |
| 2. Staff Roles and RBAC | 4/4 | Complete | 2026-04-25 |
| 3. Operational Dashboard | 3/3 | Complete | 2026-04-25 |
| 4. Patient CRM | 4/4 | Complete | 2026-04-26 |
| 5. Appointments | 4/4 | Complete | 2026-04-27 |
| 6. Treatments | 4/4 | Complete | 2026-04-27 |
| 7. Billing Operations | 4/4 | Complete | 2026-04-27 |
| 8. AI Draft Assistant | 4/4 | Complete | 2026-04-27 |
| 9. Audit Log Experience | 3/3 | Complete | 2026-04-27 |
