# Dental AI OS Security And Privacy Foundations

## Security Intent

Dental AI OS must be built as a privacy-first healthcare-adjacent SaaS platform. Even in development mode with demo data only, the product architecture should reflect production-grade discipline around tenant isolation, least privilege, traceability, and data minimization.

Security is not a later hardening phase. It is a foundational requirement that must shape product scope, data design, access control, logging, and AI workflows from the beginning.

## Privacy Principles

- Minimize data collection to what is operationally necessary
- Treat all patient-related fields as sensitive by default, even when using demo data
- Avoid storing unnecessary free-text content
- Restrict visibility of sensitive or financially sensitive data to roles with a valid business need
- Design logs, traces, analytics, and error payloads so they do not become a secondary leak path
- Default to redact, summarize, or omit when full content is not required

## Tenant Isolation

### Core Rules

- Every clinic-owned record must include `clinicId`
- Clinic isolation must be enforced in data access, business logic, and UI flows
- The system must never assume a single-clinic deployment model
- Access decisions must consider both the current actor's membership and the target record's `clinicId`

### Enforcement Expectations

- Query services must filter by `clinicId`
- Mutations must validate that related records belong to the same clinic
- UI lists and detail pages must only surface clinic-scoped records
- Route access must fail closed when clinic membership is missing or invalid
- Background jobs and future integrations must preserve clinic context explicitly

### Isolation Failure Examples To Prevent

- Fetching a record by `id` without confirming `clinicId`
- Joining related records without verifying same-clinic ownership
- Reusing global caches without tenant scoping
- Exposing cross-tenant counts or analytics in dashboards

## RBAC

### MVP Roles

- Clinic owner
- Dentist
- Receptionist
- Dental assistant
- Billing/admin staff

### Access Control Principles

- All staff-facing product areas require role-based access control
- Permissions are granted through clinic membership, not only authentication
- The platform should enforce least privilege rather than broad role access
- Sensitive financial and AI review actions should be more restricted than basic operational viewing
- Treatment record access is restricted to clinic owners only in the MVP, including read, write, status changes, and linked treatment context exposed through AI or billing workflows

### Enforcement Layers

- UI navigation and page access
- Server actions and API handlers
- Domain services
- Database query construction

### RBAC Requirements

- Unauthenticated users must have no access to staff workflows
- Authenticated users without valid clinic membership must have no clinic data access
- Unauthorized actions must fail consistently and safely
- Role checks must be explicit for create, update, archive, cancel, approve, and review actions

## Audit Logging

### Required Coverage

Audit logs are mandatory for actions involving:

- Patients
- Appointments
- Treatments
- Billing
- AI actions

### Minimum Audit Fields

- Which clinic the event belongs to
- Which staff membership acted
- What entity type was affected
- Which entity was affected
- What action occurred
- When it occurred
- Minimal structured metadata needed for investigation

### Logging Principles

- Audit events must support accountability and troubleshooting
- Audit logs must not store unnecessary sensitive patient content
- Redacted summaries are preferred over raw before/after payloads
- Audit generation should happen at the same time as the business action, not as an optional follow-up

### Product Interpretation

- The audit log module UI may be built later in the required module order
- The capture of audit events for required actions must exist from the moment those modules are implemented

## Sensitive Data Handling

### Development Data Policy

- Demo and mock data only
- No real patient data in local databases, staging, tests, fixtures, screenshots, exports, or prompts
- Seed data must be obviously synthetic and non-identifying

### Application Data Handling Principles

- Collect the minimum data necessary for MVP workflows
- Avoid broad unrestricted note fields unless they are intentionally scoped
- Restrict access to billing data and patient contact data based on role
- Prefer structured fields over ambiguous free-text where possible

### Storage Guidance

- Store operationally necessary records only
- Avoid duplicating sensitive content across tables
- Soft-delete or archive where traceability matters, instead of destructive deletion

## Logging Rules

### Prohibited Logging Patterns

- Logging full patient records to server logs
- Logging appointment or treatment note bodies in application logs
- Logging billing details beyond minimal debugging-safe identifiers
- Logging raw AI prompts that include sensitive content
- Returning verbose internal error payloads to the client

### Required Logging Practices

- Use structured logs with minimal identifiers
- Prefer entity IDs, clinic IDs, action types, and correlation IDs over content payloads
- Redact or omit user-entered text unless explicitly approved for a safe operational reason
- Ensure logs can help diagnose failures without revealing unnecessary record contents

### Error Handling Guidance

- User-facing errors should be generic and safe
- Internal diagnostics should use redacted context
- Validation failures should identify the rule violation without echoing sensitive inputs

## Demo Data Policy

### Hard Rules

- All development, test, staging, screenshot, and demo environments must use synthetic data only
- No copied production data sets
- No partially anonymized real patient records
- No real patient-sensitive content in AI prompts

### Demo Data Standards

- Use fictional names, addresses, phone numbers, and dates
- Avoid synthetic data that accidentally resembles real local patient rosters
- Label sample clinics and users clearly as demo entities
- Keep demo scenarios realistic enough to validate workflows without mimicking real people

## Progressive Web App Security

The MVP PWA is limited to installability and app-like presentation of the existing web application. It must not provide offline access to authenticated clinic-owned records.

Service worker behavior must:

- Avoid caching patient, appointment, treatment, billing, AI artifact, audit log, or authenticated dashboard responses
- Avoid storing user-entered content, prompts, AI outputs, or billing details in browser-managed caches
- Use no-cache service worker headers so browser clients receive service worker updates promptly
- Keep notification payloads, if added later, free of patient-sensitive content and scoped to safe operational alerts
- Preserve the same server-side tenant isolation, RBAC, audit logging, and AI review rules as the desktop web app

## Secure-By-Default Product Expectations

- New clinic-owned models must include `clinicId`
- New routes and actions must define role requirements explicitly
- New patient, appointment, treatment, billing, and AI features must emit audit events
- New logs must be reviewed for sensitive content exposure risk
- New AI features must pass the AI policy before implementation
- New cross-module links to treatment records must check `treatments.read` before exposing treatment identifiers, labels, or navigation

## Release Gate

No feature should be considered ready unless:

- Tenant boundaries are explicit and enforced
- RBAC is implemented and tested at appropriate layers
- Audit logging exists where required
- Logging and prompts avoid sensitive content leakage
- Demo/mock data policy is preserved
