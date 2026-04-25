# Phase 04: Patient CRM - Research

**Researched:** 2026-04-25
**Domain:** Next.js App Router patient CRM, Prisma 7/PostgreSQL, clinic-scoped DAL, capability RBAC, audit-safe mutations
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
## Implementation Decisions

### Patient Profile Shape
- **D-01:** Phase 4 should store a core operational patient profile: first name, last name, date of birth, sex, phone, email, address fields, status, optional external reference, short operational notes, created/updated timestamps, and archive timestamp.
- **D-02:** Patient notes are allowed as one short operational note field with validation and demo-only expectations. Do not introduce rich clinical notes or broad medical-history authoring in Phase 4.
- **D-03:** Initial patient lifecycle status should be limited to `ACTIVE` and `ARCHIVED`.
- **D-04:** Patients should support an optional clinic-local `externalReference` for synthetic chart/account numbers. It should be scoped to the clinic and usable in search.

### List And Search Workflow
- **D-05:** `/patients` should feel like a compact searchable operational table/directory, not a card grid or intake-first workspace.
- **D-06:** Patient list rows should show name, date-of-birth or age cue, phone/email, status, external reference, and updated date.
- **D-07:** Search should be server-side and clinic-scoped across patient name, contact fields, and external reference.
- **D-08:** Archived patients should be hidden by default and available through an explicit archived filter/view.

### Patient Detail Layout
- **D-09:** Patient detail should prioritize profile summary first, followed by operational context panels for later linked records.
- **D-10:** Future appointments, treatments, billing, and AI linkage should appear as honest readiness/empty panels only. Do not show fake counts, disabled future links, or placeholder records before those modules ship.
- **D-11:** Phase 4 should not add a dedicated audit/activity preview on patient detail. Capture patient audit events now for the Phase 9 audit UI.
- **D-12:** Detail actions should be permission-aware: roles with `patients.write` can edit and archive; roles with only `patients.read` get view-only patient detail.

### Create, Edit, And Archive Behavior
- **D-13:** Patient creation should use a dedicated `/patients/new` page with a focused form.
- **D-14:** Patient editing should use a dedicated `/patients/[id]/edit` page, ideally sharing form structure with patient creation where practical.
- **D-15:** After archive, staff should land on the patient detail page showing archived status and limited actions.
- **D-16:** Audit metadata for patient create/update/archive must remain minimal and redacted: changed field names, previous/new status for archive, and correlation identifiers if available. Do not store full before/after patient snapshots in audit metadata.

### Permission And Tenant Rules
- **D-17:** Patient data access must reuse the existing `ACTIVE` `StaffMembership` clinic context and static capability model rather than introducing route-local role checks.
- **D-18:** `patients.read` gates patient list/search/detail. `patients.write` gates create, edit, and archive mutations.
- **D-19:** Every patient query and mutation must filter by `clinicId` from the resolved clinic context in addition to patient identifiers where relevant.
- **D-20:** Patient archive is the only removal behavior in Phase 4. No destructive patient deletion controls or service methods should be introduced.

### Claude's Discretion
- Exact enum names and Prisma field names, as long as they preserve the selected `ACTIVE`/`ARCHIVED` lifecycle, clinic ownership, and future linkage needs.
- Exact patient form component breakdown and route file organization, as long as create/edit remain dedicated pages and validation stays strict.
- Exact responsive table/card fallback implementation for mobile, as long as desktop remains a compact operational directory.
- Exact wording for patient readiness panels, success notices, and empty states, as long as they are honest, operational, and avoid implying unavailable downstream workflows.

### Deferred Ideas (OUT OF SCOPE)
- Appointment scheduling and patient-linked schedule views - Phase 5.
- Treatment records, treatment status tracking, and clinical draft notes - Phase 6.
- Billing records, line items, and financial workflow linkage - Phase 7.
- AI patient-related draft assistance, provenance, and human review flows - Phase 8.
- Patient-specific audit/activity preview or full audit log filtering UI - Phase 9.
- Patient portal access, file uploads, imaging storage, advanced medical history authoring, and production PHI workflows - out of MVP scope unless future docs explicitly change.
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| PAT-01 | Authorized staff can create patient records using demo-only data | Add `Patient` schema, synthetic seed patients, `patients.write` DAL mutation, strict Zod create schema, thin Server Action, and minimal patient-created audit event. |
| PAT-02 | Authorized staff can search and list patients within the current clinic | Use `/patients` Server Component with async `searchParams`, server-side Prisma `findMany`, `clinicId` and `patients.read` guard, explicit archived filter, and DTO-only list rows. |
| PAT-03 | Authorized staff can view patient detail with linked operational context | Add `/patients/[id]` route using `params` as a Promise, DAL lookup by `{ id, clinicId }`, profile DTO, permission-aware actions, and honest readiness panels for future modules. |
| PAT-04 | Authorized staff can update patient profile fields within their permitted scope | Reuse patient form validation on `/patients/[id]/edit`; mutation must check `patients.write`, find current record by `{ id, clinicId }`, update only approved fields, and audit changed field names only. |
| PAT-05 | Authorized staff can archive patient records without destructive deletion | Implement `archivePatient()` as status/`archivedAt` update, not delete; hide archived by default, expose archived filter, audit `previousStatus`/`newStatus`, and verify no patient delete service/control exists. |
</phase_requirements>

## Project Constraints (from CLAUDE.md / AGENTS.md)

- `CLAUDE.md` delegates to `AGENTS.md`; `AGENTS.md` is the active repo instruction source.
- Read version-matched Next.js docs in `node_modules/next/dist/docs/` before framework-level decisions.
- Documentation is a hard gate: maintain `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, and `docs/AI_POLICY.md` before feature code.
- Required module order is clinic settings, staff roles, dashboard, patient CRM, appointments, treatments, billing, AI assistant, audit logs.
- Use Next.js App Router, TypeScript strict mode, Tailwind CSS, shadcn/ui patterns, PostgreSQL, Prisma, and OpenAI API when AI phase arrives.
- Prefer Server Components; use Client Components only for interactivity or browser-only APIs.
- Every clinic-owned record must include `clinicId`; enforce clinic isolation in data access, business logic, and UI flows.
- Use demo/mock data only. Do not use real patient data in seeds, tests, fixtures, screenshots, prompts, or logs.
- Do not log patient-sensitive information. Keep audit metadata minimal and redacted.
- Enforce RBAC for staff-facing product areas with least privilege.
- Audit logging is required for patient actions at action time, even though the audit UI ships in Phase 9.
- AI behavior remains out of scope for Phase 4; patient readiness panels must not imply AI workflows exist.
- UI must be clean, light, dense, responsive, professional, and avoid nested card bloat.
- After implementation, run lint and typecheck where available.

## Summary

Phase 4 should be planned as a domain foundation, not just a set of pages. The core implementation is a `Patient` Prisma model with explicit `clinicId`, simple `ACTIVE`/`ARCHIVED` lifecycle, clinic-local optional `externalReference`, minimal operational note storage, and indexes that support the list/detail/search workflows. Every read and mutation should go through a server-only patient DAL that resolves the existing `ACTIVE` membership-backed clinic context and enforces `patients.read` or `patients.write` before touching Prisma.

The UI should remain server-first: `/patients` reads URL search params and renders a compact directory, `/patients/[id]` renders a safe detail DTO with readiness panels, and dedicated create/edit pages submit to thin Server Actions. Mutations should validate with Zod, call DAL functions, write redacted audit events, revalidate affected routes, and redirect to safe status notices that never echo patient names, emails, phone numbers, addresses, or notes.

**Primary recommendation:** Build `src/lib/patients/patients.ts` and `src/lib/validations/patient.ts` first, then route all Patient CRM pages and actions through those contracts so tenant isolation, RBAC, archive behavior, and audit redaction are testable from the start.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `next` | Installed/current: `16.2.4`; published 2026-04-15 | App Router, Server Components, Server Actions, route cache revalidation | Repo standard. Local Next docs require current App Router conventions such as Promise-based `params`/`searchParams`, DAL security, and action-level authorization. |
| `react` / `react-dom` | Installed: `19.2.4`; registry latest `19.2.5` published 2026-04-08 | Server/client component rendering and optional `useActionState` for client form state | Already pinned by the repo. Do not upgrade inside Phase 4 without a separate dependency-maintenance task. |
| `prisma` / `@prisma/client` | Installed/current: `7.8.0`; `@prisma/client` published 2026-04-22 | Patient model, typed query/mutation layer, schema validation | Existing data foundation uses Prisma 7, `prisma.config.ts`, and PostgreSQL. |
| `@prisma/adapter-pg` / `pg` | `7.8.0` / `8.20.0`; published 2026-04-22 / 2026-03-04 | PostgreSQL driver adapter | Existing `src/lib/db/prisma.ts` uses `PrismaPg`; keep patient DAL behind the same singleton. |
| `zod` | Installed/current: `4.3.6`; published 2026-01-22 | Strict boundary validation for search, create, update, archive inputs | Existing staff/settings validations use Zod 4 strict schemas. Use `z.strictObject()` and normalized transforms. |
| `server-only` | `0.0.1`; current | Prevent server modules from being bundled into client code | Existing auth, audit, staff, and Prisma modules use it. Patient DAL and validation modules that import Prisma/auth should use it. |
| Tailwind CSS | Installed/current: `4.2.4`; published 2026-04-21 | Patient CRM styling | Existing app has Tailwind 4 and no shadcn generated component registry. Use native Tailwind markup matching the UI spec. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| ESLint | Installed `9.39.4`; registry latest `10.2.1` | Static checks | Use `npm run lint` for each plan and phase gate. |
| TypeScript | Installed `5.9.3`; registry latest `6.0.3` | Strict DTO and action typing | Use `npx tsc --noEmit` for type verification; do not upgrade in this phase. |
| Prisma CLI | `7.8.0` | Schema validation and migration | Use `npx prisma validate` and `npx prisma migrate dev --name add-patients` during implementation planning. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Server-only patient DAL | Direct Prisma calls in route files | Next Server Components can query an ORM, but official Next docs recommend a DAL for new projects, and this repo already relies on DALs to centralize authorization and safe DTOs. |
| Simple Prisma `contains` search | PostgreSQL full-text/trigram search | Full-text/trigram may be useful later, but Phase 4 only needs bounded demo-scale search across a few fields. Keep it simple unless performance tests fail. |
| Dedicated client form library | Plain server forms or a tiny client island with `useActionState` | Existing forms are server-rendered. Add a client component only if inline validation/pending state is materially needed. |
| Hard delete / Prisma `delete` | Archive update with `status` and `archivedAt` | Locked decision D-20 requires archive-only lifecycle. Delete APIs increase audit and downstream linkage risk. |

**Installation:**
```bash
# No new packages are required for Phase 4.
npx prisma migrate dev --name add-patients
npx prisma generate
```

**Version verification:** Ran `npm view` on 2026-04-25 for `next`, `react`, `react-dom`, `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `zod`, `server-only`, `tailwindcss`, `typescript`, and `eslint`. Local installed versions were verified through `package.json`, `npx prisma --version`, `npx tsc --version`, and `npm run lint -- --version`.

## Architecture Patterns

### Recommended Project Structure

```text
prisma/
|-- schema.prisma                 # Add PatientStatus, PatientSex, Patient model
`-- seed.ts                       # Add synthetic demo patients only

src/
|-- app/
|   |-- patients/
|   |   |-- actions.ts            # Thin Server Actions: create/update/archive
|   |   |-- page.tsx              # Search/list directory
|   |   |-- new/page.tsx          # Dedicated create page
|   |   `-- [id]/
|   |       |-- page.tsx          # Patient detail + readiness panels
|   |       `-- edit/page.tsx     # Dedicated edit page
|   `-- page.tsx                  # Dashboard quick actions/readiness update
`-- lib/
    |-- patients/
    |   `-- patients.ts           # Server-only DAL and DTO contracts
    |-- validations/
    |   `-- patient.ts            # Zod search/create/update/archive schemas
    |-- auth/                     # Existing clinic context and capability guards
    |-- audit/                    # Existing redacted audit writer
    `-- dashboard/                # Update Patient CRM availability/counts
```

### Pattern 1: Prisma Patient Model With Tenant-First Indexes

**What:** Add `PatientStatus`, `PatientSex`, and `Patient` with `clinicId`, future relation anchor fields, `status`, `archivedAt`, timestamps, and compound indexes.

**When to use:** Plan 04-01 before any UI code, because route planning depends on stable Prisma types and query fields.

**Example:**
```prisma
enum PatientStatus {
  ACTIVE
  ARCHIVED
}

enum PatientSex {
  FEMALE
  MALE
  OTHER
  UNKNOWN
}

model Patient {
  id                String        @id @default(cuid())
  clinicId          String
  externalReference String?
  firstName         String
  lastName          String
  dateOfBirth       DateTime
  sex               PatientSex
  phone             String?
  email             String?
  addressLine1      String
  addressLine2      String?
  city              String
  stateOrRegion     String
  postalCode        String
  status            PatientStatus @default(ACTIVE)
  notes             String?
  archivedAt        DateTime?
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
  clinic            Clinic        @relation(fields: [clinicId], references: [id], onDelete: Restrict)

  @@unique([clinicId, externalReference])
  @@index([clinicId])
  @@index([clinicId, status, lastName, firstName])
  @@index([clinicId, updatedAt])
}
```

### Pattern 2: Server-Only Patient DAL Returning DTOs

**What:** Keep list/detail/create/update/archive logic in `src/lib/patients/patients.ts`, not in broad UI components.

**When to use:** Every route and Server Action that touches patient data.

**Example:**
```typescript
import "server-only";

import { PatientStatus } from "@prisma/client";

import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";
import { patientSearchInputSchema } from "@/lib/validations/patient";

export async function listPatients(input: unknown) {
  const access = await requireCapability("patients.read");
  const { query, includeArchived } = patientSearchInputSchema.parse(input);

  const searchWhere = query
    ? {
        OR: [
          { firstName: { contains: query, mode: "insensitive" as const } },
          { lastName: { contains: query, mode: "insensitive" as const } },
          { email: { contains: query, mode: "insensitive" as const } },
          { phone: { contains: query, mode: "insensitive" as const } },
          { externalReference: { contains: query, mode: "insensitive" as const } },
        ],
      }
    : {};

  const patients = await prisma.patient.findMany({
    where: {
      clinicId: access.clinicId,
      status: includeArchived ? undefined : PatientStatus.ACTIVE,
      ...searchWhere,
    },
    orderBy: [{ updatedAt: "desc" }, { lastName: "asc" }],
    take: 50,
    select: {
      id: true,
      firstName: true,
      lastName: true,
      dateOfBirth: true,
      phone: true,
      email: true,
      status: true,
      externalReference: true,
      updatedAt: true,
    },
  });

  return patients.map(toPatientListItem);
}
```

### Pattern 3: Thin Server Actions With Audit At Mutation Time

**What:** Server Actions extract `FormData`, delegate all data changes to the patient DAL, write safe audit events, revalidate affected paths, then redirect to a safe status notice.

**When to use:** Create, update, and archive flows.

**Example:**
```typescript
"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { writeAuditLog } from "@/lib/audit/audit-log";
import { archivePatient } from "@/lib/patients/patients";

export async function archivePatientAction(payload: FormData) {
  const result = await archivePatient({ patientId: String(payload.get("patientId") ?? "") });

  if (result.changed) {
    await writeAuditLog({
      clinicId: result.clinicId,
      actorMembershipId: result.actorMembershipId,
      entityType: "patient",
      entityId: result.patientId,
      action: "archived",
      summary: "Archived patient record.",
      metadata: {
        changedFields: ["status", "archivedAt"],
        previousStatus: result.previousStatus,
        newStatus: result.newStatus,
      },
    });
  }

  revalidatePath("/patients");
  revalidatePath("/patients/[id]", "page");
  redirect(`/patients/${result.patientId}?status=archived`);
}
```

### Pattern 4: Route-Level Permission Awareness Mirrors DAL Enforcement

**What:** Pages may use `requireCapability("patients.read")` or a DAL page-data function for fail-closed access, then render write controls only when `hasCapability(role, "patients.write")`.

**When to use:** `/patients`, `/patients/[id]`, `/patients/new`, and `/patients/[id]/edit`.

**Example:**
```typescript
type PatientDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PatientDetailPage({ params }: PatientDetailPageProps) {
  const { id } = await params;
  const data = await getPatientDetail(id);

  return (
    <main>
      {/* Profile summary first. Edit/archive actions only when data.canWrite && active. */}
    </main>
  );
}
```

### Anti-Patterns to Avoid

- **ID-only reads:** Never use `findUnique({ where: { id } })` for patient detail or edit. Use `findFirst({ where: { id, clinicId } })` or `updateMany({ where: { id, clinicId } })` patterns.
- **Raw patient returns:** Do not return Prisma patient objects directly to UI or action callers. Map to explicit DTOs.
- **Audit snapshots:** Do not store full before/after records, patient names, addresses, emails, phone numbers, dates of birth, or notes in audit metadata.
- **UI-only RBAC:** Hiding `Add patient` or `Archive patient` is not enough. DAL and actions must enforce `patients.write`.
- **Fake linkage panels:** Detail panels for Appointments, Treatments, Billing, and AI must not show fake counts, disabled future links, or placeholder rows.
- **Destructive patient delete:** No `deletePatient`, no patient `delete` / `deleteMany`, no delete button, no cascade-to-patient behavior in Phase 4.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Tenant context | Route-local clinic lookup or query-string clinic IDs | `getCurrentClinicContext()` through `requireCapability()` | Phase 1 locked `ACTIVE` membership-backed context; query-string tenant state invites data leaks. |
| RBAC | Inline role checks in JSX/actions | Existing `patients.read` / `patients.write` capabilities | Phase 2 locked static capability model and shared guards. |
| Search engine | Custom SQL string concatenation or client-side global filtering | Prisma `findMany` with `OR`, `contains`, `mode: "insensitive"`, `take`, and tenant/status filters | Official Prisma docs support per-field case-insensitive filtering on PostgreSQL; no search service is needed for MVP demo scale. |
| Soft-delete middleware | Global Prisma middleware that rewrites every patient query | Explicit archive status plus DAL filters | Phase 4 has only one archived model. Explicit filters are easier to verify and less likely to surprise future appointment/billing logic. |
| Form validation framework | New client form library | Zod 4 schemas plus Server Actions; optional tiny client island only for pending/inline errors | Existing repo uses Zod and server forms. New libraries are not justified. |
| Audit trail | Free-text event summaries or serialized diffs | Existing `writeAuditLog()` with whitelisted metadata | Prevents patient-sensitive leakage and keeps Phase 9 audit UI queryable. |

**Key insight:** Patient CRM is the first sensitive operational domain. The planner should optimize for invariant enforcement and redaction, not for UI speed. A compact table is easy; proving no cross-clinic, unauthorized, destructive, or over-logged behavior exists is the hard part.

## Common Pitfalls

### Pitfall 1: Fetching Patient Detail By ID Alone
**What goes wrong:** A valid patient ID from another clinic can be viewed or mutated by the wrong membership.
**Why it happens:** Prisma `id` is globally unique, so the query "works" and hides the tenant bug.
**How to avoid:** All patient detail, edit, and archive DAL functions must combine `id` with `clinicId` from `requireCapability()`.
**Warning signs:** `prisma.patient.findUnique({ where: { id` appears in patient code; actions accept `clinicId` from form data.

### Pitfall 2: Archive Treated Like Delete
**What goes wrong:** Downstream appointments, treatments, billing, and audit records lose their patient anchor or behave inconsistently.
**Why it happens:** Developers reach for Prisma `delete()` because archive looks like removal in the UI.
**How to avoid:** Implement archive as `status: ARCHIVED` plus `archivedAt`; default lists filter to `ACTIVE`; no restore workflow unless later planned.
**Warning signs:** `deletePatient`, `prisma.patient.delete`, or cascade deletion from `Clinic` to `Patient` is introduced.

### Pitfall 3: Audit Metadata Leaks Patient Content
**What goes wrong:** Audit logs become a secondary patient-sensitive data store.
**Why it happens:** Full before/after snapshots are convenient for debugging updates.
**How to avoid:** Audit changed field names only for create/update and status tokens for archive. Keep summaries generic.
**Warning signs:** Audit metadata includes `firstName`, `lastName`, `email`, `phone`, `address`, `dateOfBirth`, or `notes`.

### Pitfall 4: Search Works But Archived Filtering Lies
**What goes wrong:** Staff see archived patients in default operational flows or cannot find archived patients when intentionally filtered.
**Why it happens:** Search and status filters are composed inconsistently.
**How to avoid:** Parse search input once in Zod and compose `clinicId`, `status`, and search `OR` in the DAL. Default `includeArchived` to `false`.
**Warning signs:** UI filter state and DAL default disagree; archived patients appear on `/patients` with no explicit filter.

### Pitfall 5: Client Components Receive Too Much Patient Data
**What goes wrong:** Sensitive patient fields are serialized to the browser unnecessarily.
**Why it happens:** A client form/detail component receives the full Prisma row "for convenience."
**How to avoid:** Prefer Server Components; if a client component is needed, pass only the fields it renders or edits.
**Warning signs:** `"use client"` patient components import broad `Patient` types or receive `notes` where not required.

## Code Examples

Verified patterns from official/local sources:

### Zod Strict Patient Inputs
```typescript
// Source: Zod 4 docs for z.strictObject(), safeParse(), and object schema inference.
import "server-only";

import { z } from "zod";

const optionalText = (maxLength: number) =>
  z.preprocess((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed.length === 0 ? undefined : trimmed;
  }, z.string().trim().max(maxLength).optional());

export const createPatientInputSchema = z
  .strictObject({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    dateOfBirth: z.iso.date(),
    sex: z.enum(["FEMALE", "MALE", "OTHER", "UNKNOWN"]),
    phone: optionalText(40),
    email: optionalText(254).pipe(z.email().optional()),
    addressLine1: z.string().trim().min(1).max(160),
    addressLine2: optionalText(160),
    city: z.string().trim().min(1).max(80),
    stateOrRegion: z.string().trim().min(1).max(80),
    postalCode: z.string().trim().min(1).max(24),
    externalReference: optionalText(64),
    notes: optionalText(500),
  })
  .refine((value) => value.phone || value.email, {
    path: ["phone"],
    message: "Provide at least one demo contact method.",
  });
```

### Clinic-Scoped Update With Changed Fields
```typescript
// Source: Prisma CRUD docs for updateMany; local staff DAL pattern for clinic-scoped mutation results.
export async function updatePatient(input: unknown) {
  const access = await requireCapability("patients.write");
  const parsed = updatePatientInputSchema.parse(input);

  const current = await prisma.patient.findFirst({
    where: { id: parsed.patientId, clinicId: access.clinicId },
    select: patientMutationSelect,
  });

  if (!current) throw new Error(patientAccessError);
  if (current.status === PatientStatus.ARCHIVED) throw new Error(patientAccessError);

  const changedFields = getChangedPatientFields(current, parsed);
  if (changedFields.length > 0) {
    await prisma.patient.updateMany({
      where: { id: parsed.patientId, clinicId: access.clinicId },
      data: toPatientUpdateData(parsed),
    });
  }

  return {
    clinicId: access.clinicId,
    actorMembershipId: access.membershipId,
    patientId: current.id,
    changedFields,
    changed: changedFields.length > 0,
  };
}
```

### Server-Side Search Params In Next 16
```typescript
// Source: local Next.js layouts/pages guide: searchParams is a Promise in Server Component pages.
type PatientsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PatientsPage({ searchParams }: PatientsPageProps) {
  const query = searchParams ? await searchParams : {};
  const data = await getPatientsPageData({
    query: readSingle(query.q),
    includeArchived: readSingle(query.archived) === "1",
  });

  return <main>{/* Search strip, compact table, mobile cards */}</main>;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Page-level or UI-only authorization | DAL-centered authz plus Server Action checks | Current Next.js data-security docs, checked 2026-04-25 | Patient access must be enforced close to Prisma and repeated in mutations. |
| `params` / `searchParams` as plain objects | `params` / `searchParams` as Promises in App Router pages | Next.js 15/16 guidance, local docs checked 2026-04-25 | Patient list/detail page prop types must await these values. |
| Direct datasource URL in `schema.prisma` | Prisma 7 `prisma.config.ts` datasource setup | Existing Phase 1 decision and Prisma PostgreSQL docs | Patient migration should extend current Prisma 7 setup, not reintroduce `url = env(...)` in schema. |
| Client-side filtering of fetched records | Server-side clinic-scoped search and bounded results | Security/product docs and Prisma query docs | Do not fetch all patients to the browser to search locally. |
| Delete as lifecycle removal | Archive status and timestamp | Project security/data docs | Maintains traceability and downstream linkage readiness. |

**Deprecated/outdated:**
- `experimental_useFormState` from older Next/React examples: use React 19 `useActionState` only if a client form island is necessary.
- Broad Prisma middleware for soft delete: avoid for Phase 4 because explicit archive filters are easier to audit and verify.
- Fake downstream counts: Phase 3 explicitly rejected fake dashboard metrics; Phase 4 detail panels must remain honest readiness panels.

## Open Questions

1. **Should `externalReference` uniqueness treat case-insensitive duplicates as the same?**
   - What we know: CONTEXT requires clinic-local optional `externalReference`; Prisma unique constraints on PostgreSQL are case-sensitive by default.
   - What's unclear: Product docs do not specify whether `DEMO-001` and `demo-001` are duplicates.
   - Recommendation: Normalize `externalReference` to uppercase in validation and add `@@unique([clinicId, externalReference])`.

2. **Should archived patients be editable in Phase 4?**
   - What we know: Archive lands on detail with archived status and limited actions; no restore workflow exists.
   - What's unclear: CONTEXT does not explicitly say whether archived profile edits are allowed.
   - Recommendation: Disallow edits for archived patients in Phase 4 to avoid mutating retained records after lifecycle closure.

3. **Should patient create/edit forms be fully server-rendered or use a small client island?**
   - What we know: Current repo patterns use server-rendered forms and redirects; Next supports server forms with progressive enhancement.
   - What's unclear: Whether inline field errors are required beyond native validation and top-level safe failures.
   - Recommendation: Start with server-rendered forms and Zod validation in Server Actions. Add a client component only if the plan explicitly needs field-level returned state.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Next.js, Prisma CLI, seed scripts | Yes | `v22.20.0` | None needed |
| npm | scripts and package verification | Yes | `11.13.0` | None needed |
| Next.js local docs | Framework guidance | Yes | `16.2.4` package docs | Official website if local docs missing |
| Prisma CLI | schema validation/migration | Yes | `7.8.0` | None needed |
| PostgreSQL on localhost:5432 | migration/seed/manual smoke | Yes | Port reachable; server version not probed | Docker server is available if local DB fails |
| Docker | optional PostgreSQL fallback | Yes | `29.4.0`, daemon reachable | Use local PostgreSQL if Docker unavailable |
| ESLint | static validation | Yes | installed CLI `9.39.4` | `npx eslint` if script changes |
| TypeScript compiler | type validation | Yes | installed `5.9.3` | `npm exec tsc -- --noEmit` |

**Missing dependencies with no fallback:**
- None found.

**Missing dependencies with fallback:**
- `pg_isready` / `psql` were not found on PATH; use Prisma CLI validation/migration and `Test-NetConnection localhost:5432`, or run PostgreSQL through Docker.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None installed yet; repo currently uses lint, TypeScript, Prisma validation, and manual smoke checks |
| Config file | none for Vitest/Playwright; `eslint.config.mjs`, `tsconfig.json`, `prisma.config.ts` exist |
| Quick run command | `npm run lint && npx tsc --noEmit && npx prisma validate` |
| Full suite command | `npm run lint && npx tsc --noEmit && npx prisma validate` plus manual Patient CRM RBAC/tenant/archive smoke checklist |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| PAT-01 | Authorized staff create demo-only patient records | static + manual smoke | `npm run lint && npx tsc --noEmit && npx prisma validate` | No automated test; Wave 0 gap |
| PAT-02 | Staff search/list only current-clinic patients, archived hidden by default | static + manual smoke | `rg "clinicId: access\\.clinicId|patients\\.read|includeArchived|PatientStatus\\.ACTIVE" src/lib/patients src/app/patients` | No automated test; Wave 0 gap |
| PAT-03 | Staff view detail with future linkage readiness panels only | static + manual smoke | `rg "Appointments|Treatments|Billing|AI|readiness|patients\\.read" src/app/patients src/lib/patients` | No automated test; Wave 0 gap |
| PAT-04 | Authorized staff update permitted fields only | static + manual smoke | `rg "patients\\.write|changedFields|updateMany" src/lib/patients src/app/patients/actions.ts` | No automated test; Wave 0 gap |
| PAT-05 | Archive is non-destructive and audited | static + manual smoke | `rg "ARCHIVED|archivedAt|action: \"archived\"|deletePatient|patient\\.delete" src prisma` | No automated test; Wave 0 gap |

### Sampling Rate

- **Per task commit:** `npm run lint && npx tsc --noEmit && npx prisma validate`
- **Per wave merge:** Quick run plus manual route checks for owner/dentist/receptionist/billing admin/demo inactive membership where feasible.
- **Phase gate:** Quick run green; patient CRUD smoke works for a writer role; read-only role cannot create/edit/archive; archived patients are hidden by default and retained in archived filter; grep confirms no destructive patient delete path.

### Wave 0 Gaps

- [ ] `tests/patients/patient-validations.test.ts` - would cover PAT-01/PAT-04/PAT-05 validation and changed-field redaction if Vitest is introduced.
- [ ] `tests/patients/patient-dal.test.ts` - would cover clinic scoping, archived defaults, and archive mutation if a test database harness is introduced.
- [ ] `tests/patients/patient-routes.spec.ts` - would cover create/list/detail/edit/archive UI if Playwright is introduced.
- [ ] Framework install remains deferred by project direction; planner should not add Vitest/Playwright in Phase 4 unless explicitly authorized.

## Sources

### Primary (HIGH confidence)
- Local Next.js docs: `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component ORM data fetching and security reminder.
- Local Next.js docs: `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md` - Server Actions, direct POST reachability, action-level authorization, revalidation, redirects.
- Local Next.js docs: `node_modules/next/dist/docs/01-app/01-getting-started/03-layouts-and-pages.md` - Promise-based `searchParams` and dynamic rendering implications.
- Local Next.js docs: `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, `server-only`, minimal DTOs, mutation security, and safe return values.
- Local Next.js docs: `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - authorization checks close to data and Server Actions.
- Next.js official docs: https://nextjs.org/docs/app/getting-started/mutating-data - verified Server Functions/Actions behavior and authorization warning.
- Next.js official docs: https://nextjs.org/docs/app/guides/data-security - verified DAL guidance and safe Server Action returns.
- Prisma official docs: https://docs.prisma.io/docs/v6/orm/overview/databases/postgresql - verified Prisma 7 `prisma.config.ts` datasource and `@prisma/adapter-pg` setup.
- Prisma official docs: https://www.prisma.io/docs/v6/orm/prisma-client/queries/case-sensitivity - verified PostgreSQL `mode: "insensitive"` and index performance caveat.
- Prisma official docs: https://docs.prisma.io/docs/orm/prisma-client/queries/crud - verified `findMany`, `select`, `updateMany`, and delete behavior.
- Zod official docs: https://zod.dev/api - verified `z.strictObject()`, object schemas, `safeParse`, and Zod 4 behavior.
- Project docs: `AGENTS.md`, `CLAUDE.md`, `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, `docs/AI_POLICY.md`.
- Phase context: `.planning/phases/04-patient-crm/04-CONTEXT.md`, `.planning/phases/04-patient-crm/04-UI-SPEC.md`, prior phase contexts/research.

### Secondary (MEDIUM confidence)
- npm registry package metadata via `npm view` on 2026-04-25 for current/latest package versions and publish timestamps.
- Local environment probes for Node, npm, Prisma, Docker, PostgreSQL port, ESLint, and TypeScript.

### Tertiary (LOW confidence)
- None used for recommendations.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - verified from `package.json`, local CLIs, npm registry, and official docs.
- Architecture: HIGH - follows existing auth/staff/dashboard patterns plus current Next.js DAL guidance.
- Prisma search/index strategy: MEDIUM - Prisma `mode: "insensitive"` is official; exact index performance needs real data volume validation.
- UI route/form structure: HIGH - locked by Phase 4 context and UI spec.
- Validation/testing architecture: MEDIUM - repo has no test runner yet, so automated behavioral validation is limited to static checks and manual smoke until a later testing phase.

**Research date:** 2026-04-25
**Valid until:** 2026-05-02 for package/version guidance; 2026-05-25 for project-specific architecture decisions.
