# Requirements: Dental AI OS

**Defined:** 2026-04-25
**Core Value:** Dental clinics can run their core operations inside one tenant-safe, role-restricted system without sacrificing privacy, traceability, or human control over AI-generated drafts.

## v1 Requirements

### Foundation

- [x] **FND-01**: Clinic owner can operate inside a clinic workspace stored as an explicit tenant with a unique slug, status, and timezone
- [x] **FND-02**: Authorized staff actions and clinic-owned records are always scoped through `clinicId`-backed models and queries
- [x] **FND-03**: Developers can load synthetic clinic, staff, and patient seed data without using real patient information
- [x] **FND-04**: Authenticated users cannot reach clinic data until a valid clinic membership resolves current clinic context

### Clinic Settings

- [x] **CLN-01**: Clinic owner can view the current clinic profile and settings for their clinic
- [x] **CLN-02**: Clinic owner can update clinic identity, contact, and timezone settings
- [x] **CLN-03**: Clinic owner can update clinic business hours used by downstream scheduling workflows
- [x] **CLN-04**: Clinic owner can update appointment slot defaults used by downstream scheduling workflows
- [x] **CLN-05**: Clinic owner can update billing and invoice defaults used by downstream billing workflows

### Staff Roles

- [x] **STAF-01**: Clinic owner can invite or create staff memberships within the current clinic
- [x] **STAF-02**: Authorized admin can assign one MVP role to each clinic membership
- [x] **STAF-03**: Users with inactive or missing clinic membership cannot access clinic routes or actions
- [x] **STAF-04**: Authorized actions are enforced through shared clinic-scoped capabilities rather than scattered inline role checks
- [x] **STAF-05**: Billing and AI review permissions are more restrictive than general patient viewing when required by the workflow

### Dashboard

- [x] **DASH-01**: Staff member sees a clinic-scoped dashboard after sign-in
- [x] **DASH-02**: Dashboard shows near-term appointments and work queues appropriate to the current role
- [x] **DASH-03**: Dashboard shows accurate clinic-scoped counts for patients, treatments, billing records, and pending review work

### Patient CRM

- [x] **PAT-01**: Authorized staff can create patient records using demo-only data
- [x] **PAT-02**: Authorized staff can search and list patients within the current clinic
- [x] **PAT-03**: Authorized staff can view patient detail with linked operational context
- [x] **PAT-04**: Authorized staff can update patient profile fields within their permitted scope
- [x] **PAT-05**: Authorized staff can archive patient records without destructive deletion

### Appointments

- [x] **APT-01**: Authorized staff can create appointments linked to a valid clinic and patient
- [x] **APT-02**: Authorized staff can reschedule, cancel, and update appointment status
- [x] **APT-03**: Staff can view daily and near-term schedules scoped to the current clinic
- [x] **APT-04**: Appointment workflows validate same-clinic ownership across related records

### Treatments

- [x] **TRT-01**: Authorized clinical staff can create treatment records linked to a clinic and patient
- [x] **TRT-02**: Treatment records can optionally link to appointments and assigned clinical staff
- [x] **TRT-03**: Authorized clinical staff can move treatments through valid workflow states
- [x] **TRT-04**: Treatment records support draft operational notes without implying autonomous clinical recommendations

### Billing

- [x] **BILL-01**: Authorized billing staff can create billing records linked to clinic, patient, and appointment or treatment context
- [x] **BILL-02**: Billing records track line items, totals, adjustments, payment state, and balance due with decimal accuracy
- [x] **BILL-03**: Billing visibility and editing are more restricted than general patient viewing where appropriate

### AI Assistant

- [x] **AI-01**: Authorized staff can request AI-generated operational drafts using minimized, non-sensitive, synthetic context only
- [x] **AI-02**: AI outputs are visibly labeled draft-only and require human review before operational use
- [x] **AI-03**: Authorized reviewers can approve, reject, or discard AI artifacts with status tracking
- [x] **AI-04**: Stored AI artifacts preserve sanitized provenance without raw sensitive payloads

### Audit Logs

- [x] **AUD-01**: Patient, appointment, treatment, billing, and AI actions emit clinic-scoped audit events at action time
- [x] **AUD-02**: Audit summaries and metadata stay minimal and redacted
- [x] **AUD-03**: Authorized users can view clinic-scoped audit logs filtered by actor, module, entity, action, and date
- [x] **AUD-04**: Audit log visibility is read-only

## v2 Requirements

### Platform Expansion

- **PLAT-01**: Clinic owner can manage multiple clinic locations under one parent organization
- **PLAT-02**: Authorized admin can create custom permission sets beyond the MVP role model

### Communications

- **COMM-01**: Clinic can send production email or SMS reminders through integrated delivery channels
- **COMM-02**: Patients can self-serve appointment booking and updates through a portal

### Revenue And Integrations

- **REV-01**: Billing staff can submit insurance claims through clearinghouse integrations
- **REV-02**: Clinic can collect payments through a production payment gateway

### Advanced Operations

- **ADV-01**: Staff can manage imaging and radiograph workflows inside the platform
- **ADV-02**: Managers can use advanced analytics, benchmarking, and forecasting views

## Out of Scope

| Feature | Reason |
|---------|--------|
| Autonomous diagnosis or treatment planning | Prohibited by product and AI policy |
| Real patient data in development or testing | Violates demo-only privacy rules |
| Payment gateway integration | Explicitly deferred beyond MVP |
| Insurance clearinghouse workflows | Explicitly deferred beyond MVP |
| Patient self-service portal | Outside the MVP's staff-first operational scope |
| Native mobile apps | Web-first release only |
| Imaging and radiographs | Outside the MVP's operational scope |
| Enterprise parent-organization rollups | Excluded from the initial tenant model |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FND-01 | Phase 1 | Complete |
| FND-02 | Phase 1 | Complete |
| FND-03 | Phase 1 | Complete |
| FND-04 | Phase 1 | Complete |
| CLN-01 | Phase 1 | Complete |
| CLN-02 | Phase 1 | Complete |
| CLN-03 | Phase 1 | Complete |
| CLN-04 | Phase 1 | Complete |
| CLN-05 | Phase 1 | Complete |
| STAF-01 | Phase 2 | Complete |
| STAF-02 | Phase 2 | Complete |
| STAF-03 | Phase 2 | Complete |
| STAF-04 | Phase 2 | Complete |
| STAF-05 | Phase 2 | Complete |
| DASH-01 | Phase 3 | Complete |
| DASH-02 | Phase 3 | Complete |
| DASH-03 | Phase 3 | Complete |
| PAT-01 | Phase 4 | Complete |
| PAT-02 | Phase 4 | Complete |
| PAT-03 | Phase 4 | Complete |
| PAT-04 | Phase 4 | Complete |
| PAT-05 | Phase 4 | Complete |
| APT-01 | Phase 5 | Complete |
| APT-02 | Phase 5 | Complete |
| APT-03 | Phase 5 | Complete |
| APT-04 | Phase 5 | Complete |
| TRT-01 | Phase 6 | Complete |
| TRT-02 | Phase 6 | Complete |
| TRT-03 | Phase 6 | Complete |
| TRT-04 | Phase 6 | Complete |
| BILL-01 | Phase 7 | Complete |
| BILL-02 | Phase 7 | Complete |
| BILL-03 | Phase 7 | Complete |
| AI-01 | Phase 8 | Complete |
| AI-02 | Phase 8 | Complete |
| AI-03 | Phase 8 | Complete |
| AI-04 | Phase 8 | Complete |
| AUD-01 | Phase 9 | Complete |
| AUD-02 | Phase 9 | Complete |
| AUD-03 | Phase 9 | Complete |
| AUD-04 | Phase 9 | Complete |

**Coverage:**
- v1 requirements: 41 total
- Mapped to phases: 41
- Unmapped: 0

---
*Requirements defined: 2026-04-25*
*Last updated: 2026-04-25 after initial definition*
