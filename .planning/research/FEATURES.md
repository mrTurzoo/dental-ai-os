# Feature Research

**Domain:** Privacy-first multi-tenant dental clinic SaaS
**Researched:** 2026-04-25
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Clinic-scoped tenancy and settings | Dental clinics expect their account to behave like an isolated workspace | HIGH | This is foundational, not optional polish |
| Staff membership and RBAC | Clinic owners need role-limited access for front desk, dentists, assistants, and billing staff | HIGH | Must be enforced in routes, actions, and queries |
| Patient CRM | Core recordkeeping cannot happen without patient creation, search, and lifecycle controls | HIGH | Use demo-only data in development |
| Appointment management | Scheduling is central to daily clinic operations | HIGH | Depends on clinic defaults and patient linkage |
| Treatment tracking | Operational care workflows need treatment status and note tracking | MEDIUM | Must not imply clinical automation |
| Billing records | Clinics need a basic financial record tied to work performed | MEDIUM | Decimal money handling and stronger permissions are required |
| Auditability | Accountability is expected for sensitive operational changes | HIGH | Audit capture starts before the read-only audit UI |
| Draft-only AI assistance | AI can add value only if clearly framed as staff-review drafting support | MEDIUM | Must remain narrow and human-reviewed |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Privacy-first AI drafting with approval states | Gives staff AI help without pretending the model is a clinician | MEDIUM | Strong product differentiator if executed conservatively |
| Audit-first operational architecture | Makes the platform trustworthy for clinic owners and admins | HIGH | Hard to retrofit later, valuable from day one |
| Dense, role-aware operational workspace | Helps each staff role see only the work that matters now | MEDIUM | Depends on good RBAC and domain modeling |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Dashboard-first development | Feels visible and demo-friendly | Produces shallow UI before the tenant-safe system underneath exists | Build schema, settings, and access control first |
| Autonomous AI treatment help | Sounds innovative | Violates product policy, safety rules, and trust boundaries | Keep AI limited to draft summaries and admin text |
| Real-data seeded demos | Seems realistic | Creates privacy risk and violates repo policy | Use realistic but synthetic clinic and patient data |

## Feature Dependencies

```text
Clinic tenancy
  -> requires -> Prisma schema foundation
                    -> requires -> clinicId constraints and membership resolution

Clinic settings
  -> requires -> clinic tenancy

Staff roles and RBAC
  -> requires -> clinic tenancy
  -> enables  -> dashboard, patient CRM, appointments, treatments, billing, AI, audit UI

Patient CRM
  -> enables -> appointments
                 -> enables -> treatments
                                -> enables -> billing

Audit capture
  -> required by -> patient, appointment, treatment, billing, AI actions

AI assistant
  -> requires -> RBAC, audit capture, sanitized domain context
```

### Dependency Notes

- **Clinic settings requires clinic tenancy:** settings only make sense once each clinic is an explicit tenant boundary.
- **Staff roles enable downstream modules:** every later staff-facing module depends on membership and permission checks.
- **Appointments depend on patients:** scheduling cannot exist cleanly without clinic-scoped patient records.
- **Treatments and billing depend on appointments and patients:** these workflows become brittle if built before their upstream data links.
- **AI depends on RBAC and audit capture:** draft generation needs an accountable request and review flow, not just a provider call.

## MVP Definition

### Launch With (v1)

- [ ] Tenant-safe clinic foundation and clinic settings - downstream modules depend on these records
- [ ] Staff roles and RBAC - required for all staff-facing workflows
- [ ] Patient CRM, appointments, treatments, and billing - core operating-system value for clinics
- [ ] Audit capture and read-only audit visibility - needed for accountability across sensitive actions
- [ ] Draft-only AI assistance with approval workflow - product differentiator kept intentionally narrow

### Add After Validation (v1.x)

- [ ] Richer scheduling defaults and queue ergonomics - after baseline scheduling behavior is proven
- [ ] More nuanced billing preferences and templates - after real MVP workflows show what clinics actually need
- [ ] Additional AI drafting presets - only after the first review flow is reliable and safe

### Future Consideration (v2+)

- [ ] Patient self-service and online booking - valuable, but outside the MVP's staff-first scope
- [ ] Insurance and payment integrations - high-complexity external integrations better deferred
- [ ] Advanced analytics and enterprise rollups - defer until the core transactional system is stable

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Tenant-safe clinic foundation | HIGH | HIGH | P1 |
| Clinic settings | HIGH | MEDIUM | P1 |
| Staff roles and RBAC | HIGH | HIGH | P1 |
| Patient CRM | HIGH | HIGH | P1 |
| Appointments | HIGH | HIGH | P1 |
| Treatments | HIGH | MEDIUM | P1 |
| Billing | HIGH | MEDIUM | P1 |
| Audit log viewer | MEDIUM | MEDIUM | P1 |
| Draft-only AI assistant | MEDIUM | MEDIUM | P1 |
| Online booking | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Typical dental PMS | General clinic SaaS | Our Approach |
|---------|--------------------|---------------------|--------------|
| Staff access control | Often present but inconsistently granular | Usually role-based at the app level | Capability-based, clinic-scoped RBAC from the start |
| Scheduling workflow | Usually strong and central | Usually strong but broader than dental operations | Focused scheduling linked cleanly to patients, treatments, and clinic defaults |
| AI support | Often absent or loosely governed | Sometimes broad and unsafe in framing | Draft-only, human-reviewed, privacy-first assistance |

## Sources

- `docs/PRD.md`
- `docs/MVP_SCOPE.md`
- `docs/SECURITY.md`
- `docs/AI_POLICY.md`
- `AGENTS.md`

---
*Feature research for: privacy-first multi-tenant dental clinic SaaS*
*Researched: 2026-04-25*
