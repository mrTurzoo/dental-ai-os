# Dental AI OS MVP Scope

## Scope Intent

This document defines the first build of Dental AI OS. The MVP is intended to deliver a credible, production-oriented foundation for dental clinic operations while remaining intentionally narrow enough to implement safely and sequentially.

The MVP is not a full dental ERP, full EHR, or autonomous AI system. It is a privacy-first, multi-tenant clinic operations platform with core workflows, RBAC, auditability, and constrained AI drafting support.

## Included In MVP

- Multi-tenant clinic data model and clinic-scoped access control
- One tenant boundary per clinic with explicit `clinicId` ownership on clinic-owned records
- Staff membership and role assignment for all target user types
- Core clinic settings needed to operate the application
- Dashboard with role-relevant operational summaries
- Patient CRM for basic patient record lifecycle management
- Appointment scheduling and status management
- Treatment tracking with operational note support
- Billing records and payment status tracking
- AI assistant features limited to safe draft-generation workflows
- Audit event capture for required regulated or sensitive operational actions
- Read-only audit log visibility for authorized users
- Development and testing limited to demo/mock data only
- Responsive, installable Progressive Web App shell for mobile staff access using the same web application and tenant controls

## Excluded From MVP

- Real patient data usage in development, tests, prompts, seeds, screenshots, or demos
- Autonomous diagnosis, treatment recommendation, or treatment plan generation
- External payment processor integration
- Insurance submission or clearinghouse workflows
- Patient self-service portal or online booking
- Native iOS or Android apps distributed through app stores
- Offline access to clinic-owned patient, appointment, treatment, billing, AI, or audit data
- Imaging or radiograph handling
- Inventory and procurement management
- Telephony, SMS, and production email delivery integrations
- Enterprise organization hierarchies spanning multiple clinics under one parent account
- Advanced BI, forecasting, cohort analytics, or financial reporting suites
- Clinical charting beyond minimal treatment workflow support

## Module-By-Module Scope

### 1. Clinic Settings

Included:

- Clinic profile fields such as name, timezone, contact, address, and branding basics
- Operating hours and scheduling defaults
- Basic invoice and billing preferences
- Configuration fields required by downstream modules

Excluded:

- Multi-location rollups
- Complex insurance configuration
- External communication channel setup

Exit condition:

- The system can persist and retrieve clinic-scoped operational settings that other modules depend on

### 2. Staff Roles

Included:

- Clinic membership records for staff
- Role assignment for clinic owner, dentist, receptionist, dental assistant, and billing/admin staff
- Permission enforcement at route, server action, and data access layers
- Active and inactive membership states

Excluded:

- Fine-grained custom permission builders in the MVP UI
- Cross-clinic staff switching for a single user session unless explicitly designed later

Exit condition:

- Users only see and act on data allowed by their clinic membership and role

### 3. Dashboard

Included:

- Role-aware overview cards and lists
- Near-term appointment visibility
- Basic counts for patients, treatments, billing records, and pending review items
- Actionable operational snapshots rather than deep analytics

Excluded:

- Predictive analytics
- Complex drill-down reporting

Exit condition:

- Each target user role lands on a useful summary view of the clinic's current operational state

### 4. Patient CRM

Included:

- Patient creation, update, search, view, and archive flows
- Demographic and contact fields appropriate for operational use
- Basic patient status or tags if needed for clinic workflow
- Staff-visible patient timeline linkage to appointments, treatments, billing, and AI artifacts

Excluded:

- Patient portal access
- Advanced medical history authoring
- File uploads or imaging storage

Exit condition:

- Authorized staff can reliably manage the patient lifecycle within a single clinic boundary

### 5. Appointments

Included:

- Appointment creation, rescheduling, cancellation, and status updates
- Assignment to patient, clinic, and optionally staff
- Daily and near-term scheduling views
- Basic operational notes and scheduling metadata

Excluded:

- Online self-booking
- Waitlist optimization engines
- Messaging automation

Exit condition:

- Front-desk and clinical staff can manage the clinic schedule from inside the system

### 6. Treatments

Included:

- Treatment record creation and status tracking
- Linkage to patient and optional appointment
- Assigned clinical staff where needed
- Draft notes and treatment workflow metadata
- Owner-only access for reading, creating, updating, and changing treatment status in the MVP

Excluded:

- Autonomous treatment planning
- Imaging workflows
- Deep odontogram or specialty charting tools
- Non-owner treatment record access for dentists, dental assistants, receptionists, or billing/admin staff

Exit condition:

- Clinic owners can document and track treatment progress operationally while non-owner roles are denied treatment record access

### 7. Billing

Included:

- Billing record creation tied to patient and clinic context
- Line items, totals, adjustments, balance state, and payment status
- Staff-restricted visibility and editing
- Treatment-linked billing source selection only when the actor also has owner-only treatment read access

Excluded:

- Card processing
- Insurance claim workflows
- External accounting integrations

Exit condition:

- Billing/admin staff can track billable work and payment state inside the platform

### 8. AI Assistant

Included:

- Draft-only assistance for internal summaries, follow-up drafts, and workflow-supporting text generation
- Explicit review and approval workflow
- AI artifact storage with provenance, status, and actor tracking
- Audit logging for AI initiation, review, approval, and discard actions

Excluded:

- Diagnosis
- Treatment recommendations
- Prescription drafting
- Any feature implying unsupervised clinical decision support

Exit condition:

- AI provides staff value without receiving real patient-sensitive data and without bypassing human review

### 9. Audit Logs

Included:

- Read-only log viewer for authorized users
- Filtering by actor, entity type, module, date, and action
- Visibility limited to the current clinic

Excluded:

- External SIEM integrations
- Advanced compliance exports in the MVP

Exit condition:

- Authorized users can investigate key operational changes across required modules

## Build Order

The MVP must be built in the following order:

1. Clinic settings
2. Staff roles
3. Dashboard
4. Patient CRM
5. Appointments
6. Treatments
7. Billing
8. AI assistant
9. Audit logs

Important implementation note:

- Audit logging as infrastructure is required from the start for patient, appointment, treatment, billing, and AI actions.
- The dedicated audit log module and UI are built last, but audit event capture cannot be postponed until the final phase.

## Acceptance Criteria

### Global Acceptance Criteria

- The application architecture is multi-tenant from day one
- Every clinic-owned record includes `clinicId`
- Clinic-scoped queries and mutations do not expose cross-tenant data
- RBAC is enforced consistently across UI, server actions, and data access
- Audit events are generated for patient, appointment, treatment, billing, and AI actions
- Logs avoid unnecessary sensitive content
- Demo/mock data is the only allowed data class in development and test environments
- AI features are clearly draft-only and require human review before use
- PWA behavior does not cache authenticated clinic-owned records or sensitive workflow content for offline use

### Module Acceptance Criteria

#### Clinic Settings

- Clinic settings can be created and updated by authorized roles only
- Downstream modules can rely on clinic settings without hidden defaults

#### Staff Roles

- Each user action is constrained by clinic membership and role
- Unauthorized roles cannot access or mutate restricted resources

#### Dashboard

- Dashboard content is role-aware and clinic-scoped
- Displayed counts and lists reflect current underlying records accurately

#### Patient CRM

- Patient records can be created, searched, viewed, updated, and archived
- Patient access is restricted to authorized clinic staff

#### Appointments

- Appointment lifecycle actions are supported and auditable
- Appointment data is linked to valid clinic and patient records

#### Treatments

- Treatment records are linked correctly and update through valid workflow states
- Only clinic owners can read or mutate treatment records in the MVP
- Non-owner roles cannot access treatment records directly or through linked AI and billing context surfaces

#### Billing

- Billing records track monetary status accurately enough for MVP operations
- Billing permissions are more restrictive than general patient viewing where appropriate

#### AI Assistant

- AI requests use only approved, minimal, non-sensitive input
- Every AI output is labeled as draft-only and must be reviewed by a human

#### Audit Logs

- Authorized users can inspect required audit events for their clinic
- Audit logs support basic troubleshooting and accountability use cases

## Release Readiness Standard

The MVP is ready to proceed into implementation only when:

- The documentation set is aligned across product, scope, data, security, and AI policy
- The team can implement modules without inventing undocumented behavior
- The resulting schema and services can enforce tenant boundaries and role constraints explicitly
