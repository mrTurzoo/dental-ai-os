# Dental AI OS Product Requirements Document

## Product Summary

Dental AI OS is a privacy-first, multi-tenant SaaS platform for dental clinics. It centralizes clinic configuration, staff access, patient records, scheduling, treatment tracking, billing operations, auditability, and carefully constrained AI assistance in one operational system.

The product is intended to improve day-to-day clinic coordination without replacing clinician judgment. AI is used only to assist staff with draft content, summaries, and structured workflow support. All product behavior must preserve clinic isolation, role-based permissions, auditability, and safe handling of demo-only development data.

## Problem

Dental clinics often operate across disconnected tools, spreadsheets, messaging threads, and paper-heavy processes. This creates operational friction and increases the risk of:

- Inconsistent patient and appointment records
- Weak separation between front-desk, clinical, and billing workflows
- Poor visibility into clinic activity and staff accountability
- Incomplete traceability for operational changes
- Permission gaps that expose sensitive information too broadly
- Unstructured use of AI without sufficient review or safety controls

Small and mid-sized clinics need a modern operating system that unifies these workflows while remaining practical for real clinic operations and safe for healthcare-adjacent environments.

## Target Users

### Clinic Owner

- Needs configuration control, staff management, business visibility, and auditability
- Wants confidence that clinic data is isolated and that access is appropriately restricted

### Dentist

- Needs a reliable view of patients, appointments, and clinically relevant operational context permitted by clinic policy
- Wants AI assistance only as a draft aid, never as an autonomous clinical system
- Does not receive treatment record access in the MVP unless the clinic owner role is assigned

### Receptionist

- Needs fast patient lookup, appointment booking, schedule updates, and intake support
- Requires guardrails that prevent access to data outside assigned permissions

### Dental Assistant

- Needs appointment context and task visibility
- Should have limited access based on operational need
- Does not receive treatment record access in the MVP unless the clinic owner role is assigned

### Billing And Admin Staff

- Need billing workflows, payment tracking, claim-ready operational records, and audit trails
- Require controlled access to financial data without unnecessary exposure to broader clinical data

## Use Cases

- A clinic owner configures clinic identity, operating hours, and internal workflow defaults
- An owner or authorized admin invites staff and assigns roles with clinic-scoped permissions
- A receptionist registers a new patient and manages contact and scheduling details
- Staff search for patients within their clinic and review the minimum required operational context
- A receptionist or assistant books, reschedules, or cancels appointments
- A clinic owner records treatment progress and draft treatment notes in the MVP owner-only treatment workflow
- Billing staff create billing records tied to permitted billing source context; clinic owners may use completed treatment context
- Staff use AI to generate draft summaries, draft follow-up messages, or draft internal notes for review
- Managers review audit logs to understand who changed what and when

## Core Workflows

### 1. Clinic Setup And Access Control

1. Clinic is created as a tenant boundary
2. Clinic settings are configured
3. Staff members are invited or created within that clinic
4. Each staff member receives a role with scoped permissions
5. Access is limited to records belonging to that clinic

### 2. Patient Intake And Record Creation

1. Authorized staff create a patient profile under a clinic
2. Patient demographic and operational fields are entered using demo/mock data during development
3. The patient profile becomes available for scheduling, treatment, billing, and audit tracking
4. Record creation is logged in the audit trail

### 3. Appointment Management

1. Authorized staff create or update an appointment linked to a patient and clinic
2. Appointment status changes are captured over time
3. Schedule views surface the right clinic-scoped data to the right roles
4. Appointment changes are logged for accountability

### 4. Treatment Tracking

1. Clinic owners create treatment records linked to a patient, appointment, and clinic
2. Treatments progress through defined operational states
3. Clinic owners can add structured notes and status updates
4. Treatment changes are logged without storing unnecessary sensitive content in logs

### 5. Billing Workflow

1. Billing staff create billing records tied to the appropriate clinic, patient, and permitted source context
2. Charges, adjustments, payment status, and invoice state are tracked
3. Billing changes are auditable and role-restricted
4. Treatment-linked billing context requires clinic owner treatment access

### 6. AI-Assisted Drafting

1. A staff member initiates a supported AI action
2. The system sends only approved, non-sensitive, minimum-necessary structured context
3. AI returns a draft output clearly labeled as draft-only
4. A human reviews, edits, approves, or discards the output
5. The AI action and approval decision are logged

## MVP Features

The MVP must deliver a realistic first release that proves clinic operations, tenant isolation, RBAC, auditing, and safe AI assistance.

### Platform Foundation

- Multi-tenant clinic architecture
- Clinic-scoped authentication and staff membership model
- Role-based access control for all staff-facing features
- Cross-cutting audit logging for patient, appointment, treatment, billing, and AI actions
- Demo/mock data policy for all development and test workflows
- Responsive, installable Progressive Web App shell for mobile home screen access without native app store distribution

### Module Features

#### Clinic Settings

- Clinic profile management
- Business hours and scheduling defaults
- Basic billing and invoice preferences
- Staff-visible operational settings

#### Staff Roles

- Staff membership per clinic
- Role assignment and permission enforcement
- Support for clinic owner, dentist, receptionist, dental assistant, and billing/admin staff roles

#### Dashboard

- Clinic-level operational summary
- Appointment and task visibility by role
- Basic KPIs for schedule load, treatment activity, and billing status

#### Patient CRM

- Create, view, update, archive patient records
- Search and list patients within a clinic
- Store operationally necessary profile fields using demo/mock data during development

#### Appointments

- Create, reschedule, cancel, and update appointment status
- Link appointments to patients, staff, and clinic
- Basic schedule views and queue management

#### Treatments

- Create and track treatment records and statuses
- Associate treatments with patients, appointments, and assigned staff
- Support draft treatment notes and operational tracking
- Restrict treatment read and write access to the clinic owner role only in the MVP

#### Billing

- Create invoices or billing records
- Track charges, payment status, and adjustments
- Associate billing records to patients and, for clinic owners, treatments where applicable

#### AI Assistant

- Draft patient communication templates
- Draft internal administrative summaries
- Draft visit or workflow summaries based on approved, non-sensitive input
- Human review and explicit approval workflow

#### Audit Logs

- Read-only audit log interface
- Filter by module, actor, date, and entity
- Visibility restricted by clinic and role

## Out Of Scope For MVP

- Autonomous diagnosis, treatment planning, or clinical decision-making
- Real patient data ingestion or production PHI workflows
- Insurance clearinghouse integrations
- Payment gateway integrations
- Imaging, radiographs, or CAD/CAM workflows
- Patient self-service portal
- SMS, email, or telephony integrations beyond draft support concepts
- Inventory management
- Multi-location enterprise rollups across parent organizations
- Advanced analytics, forecasting, or benchmarking
- Native mobile applications; the MVP may provide a responsive installable PWA shell, but not app-store-distributed iOS or Android apps
- External EHR interoperability or standards integrations

## Success Criteria

### Product Success

- A clinic can configure its account and onboard staff with role-based access
- Staff can manage core patient, appointment, treatment, and billing workflows within a clinic
- Users can complete everyday operational tasks without leaving the product for core recordkeeping
- AI assistance is useful for drafting tasks while remaining obviously non-autonomous

### Security And Safety Success

- Every clinic-owned record includes `clinicId`
- Data access is always tenant-scoped
- Sensitive details are not exposed in logs or AI prompts
- Audit events exist for required operational actions
- AI outputs require human review before operational use

### Delivery Success

- The MVP scope is implementable in a staged build using the required module order
- The data model is concrete enough to move into Prisma schema design
- The documentation is specific enough to prevent speculative feature building

## Risks

### Product Risks

- Over-scoping the MVP with enterprise or integration-heavy requirements
- Building AI features before the operational data model and review flow are stable
- Letting audit logging become a delayed add-on instead of a core requirement

### Security And Compliance Risks

- Weak tenant isolation causing cross-clinic data leakage
- Role definitions that are too broad for least-privilege access
- Logging or prompting sensitive patient details unintentionally
- Treating AI output as authoritative rather than draft-only

### Delivery Risks

- Building modules out of required order and creating avoidable rework
- Starting implementation before the documentation set is aligned
- Creating schema decisions that do not consistently enforce `clinicId`

## Product Principles For Implementation

- Multi-tenancy is a non-negotiable foundation, not a later enhancement
- Privacy-first defaults outweigh convenience
- RBAC and auditability must be designed into every module
- AI is an assistive drafting layer that must stay human-reviewed and bounded
- Modular domain boundaries should allow each product area to evolve independently
