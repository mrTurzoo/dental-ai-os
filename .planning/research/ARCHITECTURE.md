# Architecture Research

**Domain:** Privacy-first multi-tenant dental clinic SaaS
**Researched:** 2026-04-25
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
+-------------------------------------------------------------+
|                 Next.js App Router Experience               |
|  route groups | server components | client islands | forms |
+----------------------+----------------------+---------------+
|      Auth and Access |   Domain Services    |   UI Prims    |
| session + membership | clinic/patient/etc.  | shadcn/ui     |
+----------------------+----------------------+---------------+
| Prisma Data Layer    | Audit Service        | AI Service     |
| tenant-safe queries  | event capture        | sanitized I/O  |
+----------------------+----------------------+---------------+
|                     PostgreSQL Database                      |
| clinic, settings, memberships, patients, appointments, etc.|
+-------------------------------------------------------------+
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| App routes | Render clinic-scoped pages and forms | App Router layouts, server components, selective client components |
| Auth and membership layer | Resolve current user, clinic, membership, and capabilities | Shared auth/session helpers plus membership-aware guards |
| Domain services | Enforce business rules and cross-entity validation | Typed server-side modules per domain |
| Prisma data layer | Execute tenant-safe queries and persistence | Prisma schema, client helpers, relation-aware service functions |
| Audit service | Record minimal, redacted events for sensitive actions | Shared event writer called inside domain actions |
| AI service | Build sanitized prompts and persist artifact lifecycle | Small service boundary around provider calls and review states |

## Recommended Project Structure

```text
src/
|-- app/                    # Routes, layouts, and server-rendered pages
|-- components/             # Shared UI primitives and module-facing components
|-- lib/
|   |-- auth/               # Session, guards, membership, capability mapping
|   |-- db/                 # Prisma client and low-level database helpers
|   |-- audit/              # Audit event contracts and writer
|   |-- ai/                 # Sanitized prompt builders and artifact workflows
|   |-- clinics/            # Clinic and clinic settings domain logic
|   |-- staff/              # Membership and RBAC logic
|   |-- patients/           # Patient domain logic
|   |-- appointments/       # Appointment domain logic
|   |-- treatments/         # Treatment domain logic
|   `-- billing/            # Billing domain logic
|-- prisma/                 # Schema, migrations, and synthetic seeds
`-- tests/                  # Later unit and e2e coverage
```

### Structure Rationale

- **`src/app/`:** Keep routing and rendering concerns separate from domain and persistence logic.
- **`src/lib/*`:** Organize by business domain so tenancy, RBAC, and audit rules stay close to the workflows they govern.
- **`prisma/`:** Centralize schema, migrations, and demo-only seeds for the tenant foundation.

## Architectural Patterns

### Pattern 1: Server-First Domain Actions

**What:** Put sensitive workflow logic on the server, then expose thin route or form handlers.
**When to use:** All create, update, archive, approve, cancel, and AI request actions.
**Trade-offs:** Slightly more ceremony, but much better privacy and rule enforcement.

**Example:**
```typescript
// page or action handler -> domain service -> prisma
await updateClinicSettings({ actor, clinicId, input });
```

### Pattern 2: Membership-Scoped Authorization

**What:** Resolve permissions from clinic membership and capabilities, not just from user auth state.
**When to use:** Every staff-facing page, action, and query.
**Trade-offs:** More up-front modeling, but avoids cross-tenant and over-broad role bugs.

**Example:**
```typescript
const membership = await requireClinicMembership(session, clinicSlug);
assertCapability(membership, "clinic.settings.write");
```

### Pattern 3: Audit-As-Part-Of-The-Action

**What:** Write audit events inside the same workflow that changes business state.
**When to use:** Patient, appointment, treatment, billing, and AI actions.
**Trade-offs:** Adds implementation overhead early, but prevents later retrofits and missing traces.

## Data Flow

### Request Flow

```text
Staff action
  -> route handler or server action
  -> auth and membership resolution
  -> domain validation and capability check
  -> Prisma read or write
  -> audit write when required
  -> typed result returned to UI
```

### State Management

```text
Database state
  -> server components fetch fresh clinic-scoped data
  -> small client components manage transient form or filter state
  -> mutations revalidate or refresh the affected route
```

### Key Data Flows

1. **Clinic settings flow:** membership check -> clinic settings domain service -> Prisma upsert -> optional audit event.
2. **Operational record flow:** membership check -> patient or appointment domain service -> same-clinic validation -> Prisma write -> audit event.
3. **AI draft flow:** membership check -> sanitized input builder -> provider call -> artifact persistence -> review workflow -> audit event.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-20 clinics | Single deployable app with PostgreSQL and Prisma is sufficient |
| 20-200 clinics | Add careful indexing, caching only with tenant keys, and stronger background job boundaries |
| 200+ clinics | Revisit reporting workloads, async processing, and read-optimized views before splitting architecture |

### Scaling Priorities

1. **First bottleneck:** Missing tenant-aware indexes on lists and lookups.
2. **Second bottleneck:** Over-fetching operational lists or computing dashboards expensively on each request.

## Anti-Patterns

### Anti-Pattern 1: ID-Only Data Access

**What people do:** Fetch records by `id` alone.
**Why it's wrong:** It is the fastest route to cross-clinic leakage.
**Do this instead:** Always combine entity identity with `clinicId` and membership context.

### Anti-Pattern 2: Mixing UI Decisions With Permission Logic

**What people do:** Hide buttons in the UI and assume that is enough.
**Why it's wrong:** Unauthorized actions remain callable if server boundaries are weak.
**Do this instead:** Enforce permissions in shared server-side guards and domain services first.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| PostgreSQL | Prisma client over a typed schema | Central persistence for all clinic-owned entities |
| OpenAI API | Narrow provider service with sanitized inputs | Enable only in the AI phase after review states exist |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| App routes <-> domain services | Direct typed function calls | Keep route files thin |
| Domain services <-> audit service | Direct shared module call | Audit capture should be explicit and testable |
| Domain services <-> Prisma layer | Direct typed queries | Preserve `clinicId` and relation validation in every workflow |

## Sources

- `docs/DATA_MODEL.md`
- `docs/SECURITY.md`
- `docs/AI_POLICY.md`
- `docs/MVP_SCOPE.md`
- `AGENTS.md`

---
*Architecture research for: privacy-first multi-tenant dental clinic SaaS*
*Researched: 2026-04-25*
