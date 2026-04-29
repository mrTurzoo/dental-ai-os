# Dental AI OS Data Model

## Data Model Goals

The Dental AI OS data model must support:

- Multi-tenant clinic isolation from day one
- Clear separation of operational domains
- Role-based access control
- Cross-cutting auditability
- AI artifact traceability with human review states
- A Prisma-friendly schema that can evolve without breaking tenant boundaries

All clinic-owned entities must explicitly carry `clinicId`. This is a hard rule, not a convention.

## PWA Data Boundary

The MVP Progressive Web App shell does not introduce new clinic-owned data models. Installability metadata, icons, and the service worker are application shell concerns only.

PWA implementation must not add browser-side persistence for clinic-owned records in the MVP. Any future offline capability would require explicit documentation updates, tenant-scoped storage design, encryption strategy, synchronization rules, conflict handling, and audit implications before implementation.

## Main Entities

### Clinic

Represents the tenant boundary.

Core fields:

- `id`
- `name`
- `slug`
- `status`
- `timezone`
- `contactEmail`
- `contactPhone`
- `addressLine1`
- `addressLine2`
- `city`
- `stateOrRegion`
- `postalCode`
- `country`
- `createdAt`
- `updatedAt`

Notes:

- A clinic owns settings, staff memberships, patients, appointments, treatments, billing records, AI artifacts, and audit events
- A clinic is the primary tenant partition key for application data

### ClinicSettings

Represents configurable operational defaults for a clinic.

Core fields:

- `id`
- `clinicId`
- `displayName`
- `businessHoursJson`
- `appointmentSlotDefaultsJson`
- `billingPreferencesJson`
- `locale`
- `timezone`
- `createdAt`
- `updatedAt`

Notes:

- Prefer explicit columns for stable settings and JSON only for controlled, versioned configuration groups
- Keep one active settings record per clinic unless versioning is later introduced

### User

Represents the identity that can sign in to the platform.

Core fields:

- `id`
- `email`
- `fullName`
- `status`
- `lastLoginAt`
- `createdAt`
- `updatedAt`

Notes:

- A user may have memberships in one or more clinics in future, but MVP access must always resolve through a clinic membership
- User does not replace clinic-scoped staff membership

### StaffMembership

Represents a user's role and status within a clinic.

Core fields:

- `id`
- `clinicId`
- `userId`
- `role`
- `status`
- `jobTitle`
- `isPrimaryOwner`
- `createdAt`
- `updatedAt`

Notes:

- This is a clinic-owned record and must include `clinicId`
- Permissions are resolved from membership role, not directly from the user record
- Add a uniqueness constraint on `clinicId + userId`

### Patient

Represents a clinic-managed patient profile.

Core fields:

- `id`
- `clinicId`
- `externalReference`
- `firstName`
- `lastName`
- `dateOfBirth`
- `sex`
- `phone`
- `email`
- `addressLine1`
- `addressLine2`
- `city`
- `stateOrRegion`
- `postalCode`
- `status`
- `notes`
- `createdAt`
- `updatedAt`
- `archivedAt`

Notes:

- During development and tests, use demo/mock data only
- Keep sensitive free-text minimized and validate what can be stored in notes

### Appointment

Represents a scheduled interaction for a patient.

Core fields:

- `id`
- `clinicId`
- `patientId`
- `assignedStaffMembershipId`
- `scheduledStartAt`
- `scheduledEndAt`
- `status`
- `reason`
- `chairOrRoom`
- `notes`
- `createdByMembershipId`
- `createdAt`
- `updatedAt`
- `cancelledAt`

Notes:

- Appointments belong to one clinic and one patient
- Assigned staff may be nullable if not yet assigned

### Treatment

Represents a treatment workflow record.

Core fields:

- `id`
- `clinicId`
- `patientId`
- `appointmentId`
- `assignedDentistMembershipId`
- `assignedAssistantMembershipId`
- `code`
- `title`
- `status`
- `summary`
- `draftNotes`
- `completedAt`
- `createdAt`
- `updatedAt`

Notes:

- Treatments should be linked to appointments when relevant, but allow null when created independently
- The model must avoid implying autonomous clinical decisions

### BillingRecord

Represents billable activity or invoice-like financial tracking.

Core fields:

- `id`
- `clinicId`
- `patientId`
- `appointmentId`
- `treatmentId`
- `billingNumber`
- `status`
- `currency`
- `subtotalAmount`
- `discountAmount`
- `taxAmount`
- `totalAmount`
- `amountPaid`
- `balanceDue`
- `issuedAt`
- `paidAt`
- `createdAt`
- `updatedAt`

Notes:

- Monetary values should use decimal types, not floating-point
- Keep financial records clinic-scoped and role-restricted

### BillingLineItem

Represents itemized billing details.

Core fields:

- `id`
- `clinicId`
- `billingRecordId`
- `description`
- `quantity`
- `unitPrice`
- `lineTotal`
- `sortOrder`
- `createdAt`
- `updatedAt`

Notes:

- Include `clinicId` even though the parent record is clinic-owned
- This preserves explicit tenant scoping and simplifies filtered queries

### AiArtifact

Represents an AI-generated draft or assistant output.

Core fields:

- `id`
- `clinicId`
- `patientId`
- `appointmentId`
- `treatmentId`
- `requestedByMembershipId`
- `reviewedByMembershipId`
- `artifactType`
- `inputSummary`
- `sanitizedPromptSnapshot`
- `outputText`
- `status`
- `reviewDecision`
- `reviewedAt`
- `createdAt`
- `updatedAt`

Notes:

- `inputSummary` should describe what context was used without storing prohibited sensitive payloads
- `sanitizedPromptSnapshot` may store a redacted or templated representation for traceability
- `status` should support states like `drafted`, `approved`, `rejected`, and `discarded`

### AuditLog

Represents a traceable record of high-value or sensitive operational actions.

Core fields:

- `id`
- `clinicId`
- `actorMembershipId`
- `entityType`
- `entityId`
- `action`
- `summary`
- `metadataJson`
- `occurredAt`
- `ipHash`
- `userAgent`

Notes:

- Audit logs must avoid storing unnecessary patient-sensitive content
- `summary` should describe the action at a high level
- `metadataJson` should be structured, minimal, and redacted

## Relationships

### Tenant And Membership Relationships

- `Clinic` has many `ClinicSettings` records over time, but MVP should treat one as current
- `Clinic` has many `StaffMembership` records
- `User` has many `StaffMembership` records

### Operational Relationships

- `Clinic` has many `Patient` records
- `Clinic` has many `Appointment` records
- `Clinic` has many `Treatment` records
- `Clinic` has many `BillingRecord` records
- `Patient` has many `Appointment` records
- `Patient` has many `Treatment` records
- `Patient` has many `BillingRecord` records
- `Appointment` may have many `Treatment` records over time if business rules allow, or one primary treatment depending on schema design choice
- `Treatment` may have one related `BillingRecord` in MVP or support one-to-many later
- `BillingRecord` has many `BillingLineItem` records

### AI And Audit Relationships

- `Clinic` has many `AiArtifact` records
- `Patient`, `Appointment`, and `Treatment` may each be associated to `AiArtifact` when relevant
- `Clinic` has many `AuditLog` records
- `StaffMembership` may be the actor for many `AuditLog` and `AiArtifact` records

## Required `clinicId` Rules

### Hard Rules

- Every clinic-owned record must include `clinicId`
- Child records must carry their own `clinicId`, even when the parent already references a clinic-owned entity
- Cross-clinic foreign key combinations must be prevented at the application and schema design level
- Queries and mutations must always filter by `clinicId` in addition to entity identifiers where appropriate

### Entities That Must Include `clinicId`

- `ClinicSettings`
- `StaffMembership`
- `Patient`
- `Appointment`
- `Treatment`
- `BillingRecord`
- `BillingLineItem`
- `AiArtifact`
- `AuditLog`

### Recommended Constraints

- Composite indexes on `clinicId` with high-frequency lookup fields such as patient name, appointment time, status, and foreign keys
- Composite uniqueness where identifiers are only unique inside a clinic, such as `clinicId + billingNumber`
- Validation that related entities share the same `clinicId`

## RBAC Model

### MVP Roles

- `CLINIC_OWNER`
- `DENTIST`
- `RECEPTIONIST`
- `DENTAL_ASSISTANT`
- `BILLING_ADMIN`

### RBAC Principles

- Access is resolved through `StaffMembership`, not raw user identity
- Role permissions are clinic-scoped
- Permission checks should exist in UI routing, server actions, and data access services
- Billing access should be narrower than general patient visibility where needed
- AI review permissions should be explicit and role-gated
- Treatment read and write capabilities are clinic-owner-only in the MVP; linked treatment context in other modules must also require `treatments.read`

### Permission Model Guidance

Use permission capabilities in code even if the database stores only the role enum in MVP. Example capabilities:

- `clinic.settings.read`
- `clinic.settings.write`
- `staff.read`
- `staff.write`
- `patients.read`
- `patients.write`
- `appointments.read`
- `appointments.write`
- `treatments.read`
- `treatments.write`
- `billing.read`
- `billing.write`
- `ai.request`
- `ai.review`
- `audit.read`

This allows implementation to map roles to capabilities without embedding permission logic everywhere.

MVP treatment capability mapping:

- `CLINIC_OWNER`: `treatments.read`, `treatments.write`
- `DENTIST`, `DENTAL_ASSISTANT`, `RECEPTIONIST`, `BILLING_ADMIN`: no treatment read or write access

## Audit Log Model

### Required Audit Coverage

Audit events are mandatory for actions involving:

- Patients
- Appointments
- Treatments
- Billing
- AI actions

### Recommended Event Structure

- `entityType`: patient, appointment, treatment, billingRecord, aiArtifact, clinicSettings, staffMembership
- `action`: created, updated, archived, cancelled, status_changed, approved, rejected, deleted, exported
- `summary`: human-readable but minimal description
- `metadataJson`: changed field names, previous status, new status, correlation identifiers, redacted context

### Design Rules

- Store who acted using `actorMembershipId`
- Store when using `occurredAt`
- Store which clinic using `clinicId`
- Never store full before/after snapshots if they include unnecessary sensitive content
- Prefer field-level redaction and whitelisted metadata keys

## AI Interaction Model

### AI Use Cases In Data

The MVP AI layer should support:

- Draft internal summaries
- Draft operational notes
- Draft follow-up communication
- Draft workflow assistance text

### AI Data Design Rules

- Store the AI artifact separately from core records
- Link AI artifacts to relevant patient, appointment, or treatment context when needed
- Require status transitions showing human review outcome
- Preserve a sanitized trace of what was requested without storing unsafe prompt payloads
- Never persist real patient-sensitive data in prompts during development

### Suggested AI Status Flow

- `requested`
- `generated`
- `approved`
- `rejected`
- `discarded`

## Future Prisma Schema Guidance

### Modeling Guidance

- Use `@id` string identifiers or UUID-compatible identifiers consistently across models
- Add `clinicId` to every clinic-owned Prisma model
- Prefer explicit relation names when the same two models relate more than once
- Use `Decimal` for financial values
- Use enums for stable workflow states and roles
- Use `Json` sparingly and only for controlled metadata or settings groups
- Add `createdAt` and `updatedAt` to all mutable records
- Add `archivedAt` or `deletedAt` for soft-delete behavior instead of hard delete where traceability matters

### Index Guidance

- Add indexes for `clinicId` on all clinic-owned tables
- Add compound indexes for common list screens, such as `clinicId + status`, `clinicId + scheduledStartAt`, and `clinicId + lastName`
- Add indexes supporting audit queries like `clinicId + occurredAt` and `clinicId + entityType`

### Integrity Guidance

- Validate that all related child records belong to the same clinic
- Avoid nullable relations when business rules require linkage
- Keep a clean distinction between user identity, clinic membership, and business entities

### Suggested Prisma Implementation Order

1. `Clinic`
2. `User`
3. `ClinicSettings`
4. `StaffMembership`
5. `Patient`
6. `Appointment`
7. `Treatment`
8. `BillingRecord`
9. `BillingLineItem`
10. `AiArtifact`
11. `AuditLog`

This order supports the documented product build sequence while ensuring tenant and permission foundations are established early.
