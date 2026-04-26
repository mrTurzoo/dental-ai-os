# Phase 06: Treatments - Research

**Researched:** 2026-04-27
**Domain:** Next.js App Router clinical operations workflows, Prisma/PostgreSQL treatment modeling, clinic-scoped RBAC, audit-safe treatment mutations
**Confidence:** HIGH

<user_constraints>

## User Constraints (from CONTEXT.md)

### Locked Decisions

### Treatment Workflow States
- **D-01:** Use a small MVP `TreatmentStatus` enum: `PLANNED`, `IN_PROGRESS`, `COMPLETED`, and `CANCELLED`.
- **D-02:** Default new treatments to `PLANNED`. Allow `PLANNED -> IN_PROGRESS`, `PLANNED -> COMPLETED`, `PLANNED -> CANCELLED`, `IN_PROGRESS -> COMPLETED`, and `IN_PROGRESS -> CANCELLED`.
- **D-03:** Treat `COMPLETED` and `CANCELLED` as terminal states in Phase 6. Completed treatments should set `completedAt`; cancelled treatments should not set `completedAt`.
- **D-04:** Do not add `ON_HOLD`, `PROPOSED`, approval states, procedure-plan states, or correction/reopen flows in Phase 6.

### Treatment Record Shape
- **D-05:** Each treatment requires `clinicId`, `patientId`, `title`, `status`, `createdAt`, and `updatedAt`.
- **D-06:** Treatments may include optional `appointmentId`, `assignedDentistMembershipId`, `assignedAssistantMembershipId`, `code`, `summary`, `draftNotes`, and `completedAt`.
- **D-07:** If `appointmentId` is present, the treatment service must validate that the appointment belongs to the same clinic and patient as the treatment.
- **D-08:** Assigned treatment staff must be active same-clinic clinical memberships: dentist assignment should use `DENTIST`; assistant assignment should use `DENTAL_ASSISTANT`.
- **D-09:** Archived patients cannot receive new treatments. Existing treatments for archived patients remain readable to authorized clinical roles for traceability.
- **D-10:** Keep `code` as an optional clinic-entered reference string in Phase 6, not a procedure catalog, insurance code library, or billing automation trigger.

### Clinical Surfaces
- **D-11:** Add `/treatments` as a compact operational treatment list, not a card grid or deep clinical chart. The list should show patient, title or code, status, optional linked appointment cue, assigned staff, and updated date.
- **D-12:** Add dedicated pages for treatment creation, detail, and edit/status workflows so each record has a stable audit-friendly surface.
- **D-13:** Patient detail should replace the Phase 4 readiness panel with real active and recent treatment panels after Phase 6 ships.
- **D-14:** Appointment detail should show linked treatments and may offer a create-treatment path when the user has `treatments.write` and the appointment is accessible.
- **D-15:** Keep dashboard treatment readiness honest: after Phase 6, make treatment routes available only for roles with `treatments.read` or `treatments.write`.

### Notes, Permissions, And Audit
- **D-16:** `treatments.read` gates treatment list, detail, patient-linked treatment panels, and appointment-linked treatment panels.
- **D-17:** `treatments.write` gates create, edit, assignment, note updates, and status transitions.
- **D-18:** Preserve the current capability map: clinic owners, dentists, and dental assistants can work with treatments; receptionists and billing admins do not get treatment access in Phase 6.
- **D-19:** Treatment `summary` and `draftNotes` are short, human-authored operational fields. They must be labeled and validated as draft operational notes, not diagnosis, treatment recommendations, AI output, or clinical sign-off.
- **D-20:** Treatment actions must emit audit events for created, updated, status changed, completed, and cancelled actions.
- **D-21:** Treatment audit metadata must stay minimal and redacted: changed field names, previous and new status tokens, and safe correlation identifiers only. Do not store patient names, treatment titles, treatment codes, summaries, draft notes, appointment reasons, or full before/after snapshots in audit metadata.

### Claude's Discretion

- Exact Prisma relation names and index names, as long as every treatment record has `clinicId` and same-clinic relationship validation.
- Exact page/component breakdown, as long as the UI remains compact, light, operational, responsive, and consistent with Patient CRM and Appointments.
- Exact validation lengths for `title`, `code`, `summary`, and `draftNotes`, as long as free text stays bounded and operational.
- Exact empty-state wording, as long as it does not imply autonomous treatment planning, AI drafting, imaging, billing, or deep charting.

### Deferred Ideas (OUT OF SCOPE)

- Odontogram, tooth-surface charting, perio charting, imaging, radiographs, and specialty clinical charting - out of MVP scope.
- Procedure catalog, insurance CDT mapping, billing automation, and claim-ready coding rules - future billing or clinical expansion, not Phase 6.
- AI-generated treatment notes, visit summaries, or treatment-plan assistance - Phase 8 only if policy-compliant and human-reviewed.
- Reopen/correction workflows for completed or cancelled treatments - future phase if operational need is documented.
- Patient-facing treatment plans, approvals, portals, or communication flows - out of MVP staff-first scope.

</user_constraints>

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TRT-01 | Authorized clinical staff can create treatment records linked to a clinic and patient. | Add `Treatment` with required `clinicId` and `patientId`; gate creation with `treatments.write`; validate active same-clinic patient server-side; never accept `clinicId` from form input. |
| TRT-02 | Treatment records can optionally link to appointments and assigned clinical staff. | Model nullable `appointmentId`, `assignedDentistMembershipId`, and `assignedAssistantMembershipId`; validate appointment clinic/patient match and clinical staff role/status before writes. |
| TRT-03 | Authorized clinical staff can move treatments through valid workflow states. | Implement a dedicated lifecycle helper with the locked transition matrix, terminal-state guards, `completedAt` behavior, and status-change audit metadata. |
| TRT-04 | Treatment records support draft operational notes without implying autonomous clinical recommendations. | Keep `summary` and `draftNotes` bounded, human-authored, and labeled as draft operational notes; exclude note bodies from audit metadata, logs, and AI language. |

</phase_requirements>

## Project Constraints (from CLAUDE.md / AGENTS.md)

- `CLAUDE.md` exists and delegates to `AGENTS.md`; `AGENTS.md` is the operative project guide.
- Read version-matched Next.js docs in `node_modules/next/dist/docs/` before framework-level recommendations.
- Documentation is a hard gate: `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, and `docs/AI_POLICY.md` must remain aligned before code changes.
- Required module order places Treatments after Appointments and before Billing; Phase 6 is the correct next module.
- Stack is Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui patterns, PostgreSQL, Prisma, and OpenAI API for later AI modules.
- Prefer Server Components by default; use Client Components only for interactivity or browser-only APIs.
- Every clinic-owned record must include `clinicId`; tenant boundaries must be explicit in schema, queries, business logic, and UI flows.
- Use demo/mock data only. Do not include real patient data in seeds, tests, fixtures, screenshots, prompts, or logs.
- Treatment routes and actions require RBAC. `treatments.read` gates views and linked panels; `treatments.write` gates create/edit/assignment/status/note mutations.
- Audit treatment actions without storing patient names, treatment titles, codes, summaries, draft notes, appointment reasons, or full snapshots in audit metadata.
- AI behavior is out of scope for Phase 6. Do not add AI-generated treatment notes, clinical advice, treatment recommendations, or autonomous planning.
- UI should remain a clean, light, dense-but-readable healthcare SaaS interface using existing component conventions.
- After code changes, run lint and typecheck where available.

## Summary

Phase 6 should be planned as an operational treatment workflow module, not a clinical charting system. The locked MVP shape is a small `Treatment` model with explicit clinic ownership, patient linkage, optional appointment/staff linkage, bounded human-authored operational notes, and a four-state lifecycle.

The safest implementation path is to mirror Phase 5 Appointments: add schema and lifecycle primitives first, then a server-only DAL that performs capability checks and same-clinic validation, then thin Server Actions that audit/revalidate/redirect, then compact Server Component pages and limited Client Component forms. Related patient and appointment pages should read treatment context through treatment DAL functions, not by importing Prisma directly.

**Primary recommendation:** implement `Treatment`, `TreatmentStatus`, validation schemas, lifecycle helpers, and server-only treatment DAL before UI work; every treatment read/mutation must be `clinicId`-filtered and capability-checked at the data boundary.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.2.4 | App Router pages, Server Components, Server Actions, path revalidation | Existing framework; local version-matched docs confirm server-side ORM data fetching, DAL security, Server Action authorization, and `revalidatePath` usage. |
| React | 19.2.4 pinned | UI rendering and `useActionState` forms | Existing Next pair. NPM latest is 19.2.5, but Phase 6 should not upgrade framework packages. |
| Prisma | 7.8.0 | Schema, migrations, typed database access | Existing ORM; project uses Prisma 7 `prisma.config.ts` datasource setup. |
| `@prisma/client` | 7.8.0 | Typed query client and generated enums | Existing DAL pattern depends on generated Prisma types. |
| `@prisma/adapter-pg` | 7.8.0 | PostgreSQL driver adapter for Prisma 7 | Existing DB adapter in `src/lib/db/prisma.ts` and `prisma/seed.ts`. |
| `pg` | 8.20.0 | PostgreSQL connectivity | Existing database driver. |
| Zod | 4.3.6 | Server input validation | Existing patient and appointment validation pattern. |
| `server-only` | 0.0.1 | Server-only module boundary | Existing auth, audit, patient, and appointment DALs use it. |
| Tailwind CSS | 4.2.4 installed | Styling | Existing styling system; continue current light dashboard classes. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| TypeScript | 5.9.3 installed | Static checking | Use `npx tsc --noEmit --pretty false` because no `typecheck` script exists. |
| ESLint / `eslint-config-next` | ESLint 10.2.1 latest, config pinned by package | Lint validation | Use `npm run lint`; do not use removed/old `next lint` assumptions. |
| shadcn/ui patterns | local style convention | Forms, buttons, tables, badges | Use the existing component style; no separate component package is installed. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Existing DAL + Server Actions | Route handlers or direct Prisma calls in pages/actions | Direct access spreads authorization and risks IDOR; Next docs recommend a DAL and DTOs for sensitive data. |
| Small enum workflow | Full procedure plan state machine | User explicitly locked MVP states and deferred proposal/approval/reopen flows. |
| Optional clinic-entered `code` | Procedure catalog/CDT/insurance code library | Deferred to future clinical/billing expansion; Phase 6 must not imply billing automation. |
| Human-authored `draftNotes` | AI-generated treatment notes or clinical recommendation drafting | AI treatment assistance is deferred to Phase 8 and must remain policy-reviewed. |
| Application-level same-clinic validation | Trusting foreign keys alone | Foreign keys confirm row existence, not tenant/patient relationship semantics; service checks still required. |

**Installation:**

No new runtime dependencies are recommended for Phase 6.

```bash
npx prisma migrate dev --name add-treatments
npx prisma generate
```

**Version verification:** Checked with `npm view` and `npm ls` on 2026-04-27.

| Package | Repo/Installed Version | Registry Version Checked | Publish/Modified Date |
|---------|------------------------|--------------------------|-----------------------|
| `next` | 16.2.4 | 16.2.4 | registry modified 2026-04-18 |
| `prisma` | 7.8.0 | 7.8.0 | registry modified 2026-04-22 |
| `@prisma/client` | 7.8.0 | 7.8.0 | registry modified 2026-04-22 |
| `@prisma/adapter-pg` | 7.8.0 | 7.8.0 | registry modified 2026-04-22 |
| `pg` | 8.20.0 | 8.20.0 | registry modified 2026-03-04 |
| `zod` | 4.3.6 | 4.3.6 | registry modified 2026-01-25 |
| `react` | 19.2.4 | latest 19.2.5 | registry modified 2026-04-24 |
| `tailwindcss` | 4.2.4 | 4.2.4 | registry modified 2026-04-26 |

## Architecture Patterns

### Recommended Project Structure

```text
prisma/
|-- schema.prisma                  # TreatmentStatus enum, Treatment model, relations, indexes
`-- seed.ts                        # Synthetic treatment records only

src/
|-- app/
|   |-- treatments/
|   |   |-- actions.ts             # Thin Server Actions, audit/revalidate/redirect only
|   |   |-- page.tsx               # Compact list/work queue
|   |   |-- new/page.tsx           # Create route
|   |   |-- [id]/page.tsx          # Detail and status actions
|   |   |-- [id]/edit/page.tsx     # Edit/assignment/note route
|   |   `-- _components/           # Client form state only where needed
|   |-- patients/[id]/page.tsx     # Active/recent treatment panels
|   `-- appointments/[id]/page.tsx # Linked treatment panel and create affordance
|-- lib/
|   |-- treatments/
|   |   |-- treatments.ts          # Server-only DAL, DTOs, same-clinic validation
|   |   `-- lifecycle.ts           # Transition matrix and terminal helpers
|   `-- validations/treatment.ts   # Zod schemas and bounded text normalization
```

### Pattern 1: Server-Only Treatment DAL

**What:** Put Prisma reads/writes, capability checks, same-clinic validation, and DTO shaping in `src/lib/treatments/treatments.ts` with `import "server-only"`.

**When to use:** All treatment list/detail/panel reads and all create/update/status mutations.

**Example:**

```typescript
// Source pattern: src/lib/appointments/appointments.ts and Next data-security DAL guidance
import "server-only";

import { MembershipStatus, PatientStatus, Role, TreatmentStatus } from "@prisma/client";

import { requireCapability } from "@/lib/auth/require-capability";
import { prisma } from "@/lib/db/prisma";

export async function createTreatment(input: unknown) {
  const access = await requireCapability("treatments.write");
  const parsed = createTreatmentInputSchema.parse(input);

  const patient = await prisma.patient.findFirst({
    where: {
      id: parsed.patientId,
      clinicId: access.clinicId,
      status: PatientStatus.ACTIVE,
    },
    select: { id: true },
  });
  if (!patient) {
    throw new Error("Select an active patient in this clinic.");
  }

  // Validate optional appointment and assigned clinical staff before create.
  return prisma.treatment.create({
    data: {
      clinicId: access.clinicId,
      patientId: patient.id,
      status: TreatmentStatus.PLANNED,
      title: parsed.title,
      code: parsed.code ?? null,
      summary: parsed.summary ?? null,
      draftNotes: parsed.draftNotes ?? null,
    },
    select: { id: true, patientId: true },
  });
}
```

### Pattern 2: Dedicated Lifecycle Helper

**What:** Encode transition rules in one helper, then call it from status mutations and UI action rendering.

**When to use:** Any status button, status select, or mutation path.

**Example:**

```typescript
// Source pattern: src/lib/appointments/lifecycle.ts
import "server-only";

import type { TreatmentStatus } from "@prisma/client";

export const terminalTreatmentStatuses: readonly TreatmentStatus[] = [
  "COMPLETED",
  "CANCELLED",
] as const;

export const allowedTreatmentStatusTransitions: Record<
  TreatmentStatus,
  readonly TreatmentStatus[]
> = {
  PLANNED: ["IN_PROGRESS", "COMPLETED", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function isTerminalTreatmentStatus(status: TreatmentStatus) {
  return terminalTreatmentStatuses.includes(status);
}

export function canTransitionTreatmentStatus(
  from: TreatmentStatus,
  to: TreatmentStatus,
) {
  return allowedTreatmentStatusTransitions[from].includes(to);
}
```

### Pattern 3: Thin Server Actions

**What:** Server Actions should parse form payloads, call treatment DAL functions, write redacted audit logs, revalidate affected paths, and redirect.

**When to use:** Create, update, assignment changes, note updates, and status transitions.

**Example:**

```typescript
// Source pattern: src/app/appointments/actions.ts and Next Server Action guidance
"use server";

import "server-only";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { writeAuditLog } from "@/lib/audit/audit-log";
import { updateTreatmentStatus } from "@/lib/treatments/treatments";

export async function updateTreatmentStatusAction(payload: FormData) {
  const result = await updateTreatmentStatus({
    treatmentId: String(payload.get("treatmentId") ?? ""),
    status: String(payload.get("status") ?? ""),
  });

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    entityType: "treatment",
    entityId: result.treatmentId,
    action: result.newStatus === "COMPLETED"
      ? "treatment.completed"
      : result.newStatus === "CANCELLED"
        ? "treatment.cancelled"
        : "treatment.status_changed",
    summary: "Changed treatment status.",
    metadata: {
      changedFields: result.changedFields,
      previousStatus: result.previousStatus,
      newStatus: result.newStatus,
    },
  });

  revalidatePath("/treatments");
  revalidatePath(`/treatments/${result.treatmentId}`);
  revalidatePath(`/patients/${result.patientId}`);
  if (result.appointmentId) {
    revalidatePath(`/appointments/${result.appointmentId}`);
  }
  redirect(`/treatments/${result.treatmentId}?status=status-updated`);
}
```

### Anti-Patterns to Avoid

- **Direct Prisma imports in treatment pages:** Put query logic in server-only DALs so authorization and DTO filtering stay centralized.
- **Trusting hidden form fields for tenant scope:** Forms may send IDs; only `getCurrentClinicContext`/`requireCapability` can supply `clinicId`.
- **Creating treatments for archived patients:** Existing archived patient treatments may be readable, but new treatment creation must require `PatientStatus.ACTIVE`.
- **Appointment linkage by appointment ID alone:** If `appointmentId` is present, validate same `clinicId` and same `patientId`.
- **Assignment to any active staff:** Dentist assignment must be active same-clinic `DENTIST`; assistant assignment must be active same-clinic `DENTAL_ASSISTANT`.
- **Audit metadata containing treatment content:** Log only changed field names/status tokens/correlation IDs, never title, code, summary, draft notes, patient names, or appointment reasons.
- **Clinical language creep:** Avoid "diagnosis", "recommendation", "approved treatment plan", "AI summary", "clinical sign-off", and similar copy in Phase 6 treatment notes.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Authorization | Inline role checks scattered in pages/actions | `requireCapability("treatments.read/write")` and existing capability map | Centralized RBAC prevents route-specific drift and keeps billing/receptionist restrictions intact. |
| Tenant isolation | Client-provided `clinicId` or global `findUnique({ id })` reads | `clinicId` from current context plus `findFirst`/`updateMany` filters | Prevents IDOR and cross-clinic leakage. |
| Workflow validation | Ad hoc status button checks only in UI | `src/lib/treatments/lifecycle.ts` used by DAL and UI | Server Actions are direct POST endpoints; UI hiding is not authorization. |
| Form validation | Manual string checks | Zod schemas in `src/lib/validations/treatment.ts` | Matches existing patient/appointment patterns and gives field-level errors. |
| Audit sanitization | Custom JSON snapshots or before/after dumps | Existing `writeAuditLog` sanitization with whitelisted metadata | Audit logs must not become a sensitive content leak. |
| Treatment catalog/billing rules | Procedure code libraries, CDT mapping, charge automation | Optional bounded `code` string only | Billing and procedure catalog complexity is explicitly deferred. |
| AI note generation | Prompting or storing AI treatment drafts | Human-authored `summary`/`draftNotes` labels only | AI treatment assistance is Phase 8 scope and policy-gated. |

**Key insight:** The hard part is not the table or pages; it is preventing treatment workflows from weakening tenant isolation, role boundaries, audit redaction, and clinical-safety language. Reuse the existing platform primitives instead of inventing parallel logic.

## Common Pitfalls

### Pitfall 1: Linking Cross-Clinic or Wrong-Patient Appointments

**What goes wrong:** A treatment created for patient A links to an appointment for patient B or another clinic.

**Why it happens:** The implementation validates `appointmentId` exists but does not validate `clinicId` and `patientId` together.

**How to avoid:** In treatment create/update services, look up optional appointment with `{ id, clinicId: access.clinicId, patientId: parsed.patientId }`.

**Warning signs:** A helper named `validateAppointment(id)` without patient/clinic inputs.

### Pitfall 2: Treating UI Gating as Security

**What goes wrong:** Receptionists or billing admins cannot see treatment buttons, but can still POST directly to a Server Action.

**Why it happens:** Next Server Actions are reachable as direct POST requests.

**How to avoid:** Every treatment DAL mutation must call `requireCapability("treatments.write")`; every read must call `requireCapability("treatments.read")`.

**Warning signs:** A Server Action imports `prisma` directly or accepts `clinicId`.

### Pitfall 3: Leaking Sensitive Note Content Through Audit

**What goes wrong:** Audit metadata stores treatment title, code, summary, or draft note content.

**Why it happens:** Developers capture full before/after records for troubleshooting.

**How to avoid:** Return only `changedFields`, `previousStatus`, `newStatus`, `clinicId`, `actorMembershipId`, `treatmentId`, `patientId`, and optional `appointmentId` from mutation services.

**Warning signs:** Audit metadata includes fields named `title`, `code`, `summary`, `draftNotes`, `before`, or `after`.

### Pitfall 4: Reopen/Correction Scope Creep

**What goes wrong:** Completed/cancelled treatments become editable or get a reopen action.

**Why it happens:** Generic edit pages do not check terminal states.

**How to avoid:** Add `assertTreatmentEditable` for content/assignment edits and reject terminal states unless the user decisions change in a future phase.

**Warning signs:** Edit pages load form data for `COMPLETED` or `CANCELLED` treatments.

### Pitfall 5: Clinical-AI Copy Drift

**What goes wrong:** UI copy says "treatment recommendation" or "AI draft", implying autonomous clinical decision support.

**Why it happens:** Note labels borrow future AI assistant language.

**How to avoid:** Use "Draft operational note" and "Human-authored staff note" language; do not mention diagnosis, recommendation, AI, approval, or sign-off.

**Warning signs:** Placeholder text asks the user to "generate" or "recommend" treatment content.

## Code Examples

Verified patterns from project code and official docs:

### Prisma Model Shape

```prisma
// Source: docs/DATA_MODEL.md and Prisma relation/index docs
enum TreatmentStatus {
  PLANNED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

model Treatment {
  id                            String          @id @default(cuid())
  clinicId                      String
  patientId                     String
  appointmentId                 String?
  assignedDentistMembershipId   String?
  assignedAssistantMembershipId String?
  code                          String?
  title                         String
  status                        TreatmentStatus @default(PLANNED)
  summary                       String?
  draftNotes                    String?
  completedAt                   DateTime?
  createdAt                     DateTime        @default(now())
  updatedAt                     DateTime        @updatedAt
  clinic                        Clinic          @relation(fields: [clinicId], references: [id], onDelete: Restrict)
  patient                       Patient         @relation(fields: [patientId], references: [id], onDelete: Restrict)
  appointment                   Appointment?    @relation(fields: [appointmentId], references: [id], onDelete: SetNull)
  assignedDentistMembership     StaffMembership? @relation("AssignedTreatmentDentist", fields: [assignedDentistMembershipId], references: [id], onDelete: SetNull)
  assignedAssistantMembership   StaffMembership? @relation("AssignedTreatmentAssistant", fields: [assignedAssistantMembershipId], references: [id], onDelete: SetNull)

  @@index([clinicId])
  @@index([clinicId, status, updatedAt])
  @@index([clinicId, patientId, updatedAt])
  @@index([clinicId, appointmentId])
  @@index([clinicId, assignedDentistMembershipId, status])
  @@index([clinicId, assignedAssistantMembershipId, status])
}
```

Planner note: relation names may vary, but `Clinic`, `Patient`, `Appointment`, and `StaffMembership` reverse relation fields must be added so Prisma validates. If using multiple relations to `StaffMembership`, relation names are required.

### Treatment Validation Schema

```typescript
// Source pattern: src/lib/validations/appointment.ts
import "server-only";

import { z } from "zod";

const treatmentStatusValues = [
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

const emptyStringToUndefined = (value: unknown) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

const optionalText = (maxLength: number) =>
  z.preprocess(emptyStringToUndefined, z.string().trim().max(maxLength).optional());

export const createTreatmentInputSchema = z.strictObject({
  patientId: z.string().trim().min(1).max(64),
  appointmentId: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).max(64).optional()),
  assignedDentistMembershipId: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).max(64).optional()),
  assignedAssistantMembershipId: z.preprocess(emptyStringToUndefined, z.string().trim().min(1).max(64).optional()),
  code: optionalText(64),
  title: z.string().trim().min(1).max(120),
  summary: optionalText(300),
  draftNotes: optionalText(1000),
});

export const updateTreatmentStatusInputSchema = z.strictObject({
  treatmentId: z.string().trim().min(1).max(64),
  status: z.enum(treatmentStatusValues),
});
```

### Clinical Staff Validation

```typescript
// Source pattern: src/lib/appointments/appointments.ts validateStaffMembershipForClinic
async function validateClinicalStaffAssignment(input: {
  clinicId: string;
  staffMembershipId: string | undefined;
  requiredRole: "DENTIST" | "DENTAL_ASSISTANT";
}) {
  if (!input.staffMembershipId) return null;

  const membership = await prisma.staffMembership.findFirst({
    where: {
      id: input.staffMembershipId,
      clinicId: input.clinicId,
      status: MembershipStatus.ACTIVE,
      role: input.requiredRole,
    },
    select: { id: true },
  });

  if (!membership) {
    throw new Error("Select active clinical staff in this clinic.");
  }

  return membership;
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Page/API-level auth checks only | DAL-centered authorization and DTO filtering | Next App Router security guidance current as of March 31, 2026 | Treatment services should own `treatments.read/write`, same-clinic filters, and safe return shapes. |
| Server Actions treated as private UI callbacks | Server Actions treated as direct POST endpoints requiring authorization | Next App Router security guidance current as of March 31, 2026 | Every mutation must re-authorize and validate ownership server-side. |
| Prisma datasource URL in `schema.prisma` | Prisma 7 `prisma.config.ts` datasource plus `@prisma/adapter-pg` | Locked in Phase 1 and present in repo | Add treatment schema without reverting datasource config. |
| `next lint` | `eslint` CLI via `npm run lint` | Current package scripts | Planner should use `npm run lint`, plus explicit `npx tsc --noEmit`. |
| Full clinical charting in treatment modules | Operational treatment tracking only | Locked by MVP scope and Phase 6 context | No odontogram, imaging, procedure catalogs, AI clinical suggestions, or patient-facing plans. |

**Deprecated/outdated:**

- Do not use legacy Pages Router patterns, API Routes for form mutations, or `next lint` assumptions.
- Do not use older Prisma examples that put datasource URL directly in `schema.prisma`; this repo uses `prisma.config.ts`.
- Do not add calendar, charting, AI, billing automation, or procedure-code libraries for Phase 6.

## Open Questions

1. **Exact validation lengths for treatment text fields**
   - What we know: User delegated exact lengths to implementation discretion, provided text remains bounded and operational.
   - What's unclear: Final max lengths for `title`, `code`, `summary`, and `draftNotes`.
   - Recommendation: Use `title` 120, `code` 64, `summary` 300, `draftNotes` 1000 unless implementation finds an existing form convention requiring adjustment.

2. **Whether terminal treatments can still edit non-status fields**
   - What we know: `COMPLETED` and `CANCELLED` are terminal; reopen/correction is deferred.
   - What's unclear: Whether a completed treatment's typo can be edited in Phase 6.
   - Recommendation: Treat terminal treatments as read-only for Phase 6 edits to avoid implicit correction workflows; future phase can add correction audit semantics.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Next/Prisma tooling | yes | v22.20.0 | none needed |
| npm | package scripts and version checks | yes | 11.13.0 | none needed |
| Prisma CLI | migration, generate, validate | yes | 7.8.0 | none needed |
| PostgreSQL service on localhost:5432 | Prisma migrate/seed/dev DB | yes | port open | Docker is available if local service changes |
| `psql` CLI | optional manual DB inspection | no | - | Use Prisma CLI or install PostgreSQL client if manual SQL inspection is needed |
| Docker | optional DB fallback | yes | 29.4.0 | none needed |

**Missing dependencies with no fallback:**

- None for Phase 6 planning. `psql` is missing, but Prisma CLI and the active PostgreSQL port are sufficient for migration and validation workflows.

**Missing dependencies with fallback:**

- `psql` CLI missing; use Prisma tooling for planned work.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None installed; Vitest and Playwright are explicitly deferred in `.planning/STATE.md` |
| Config file | none |
| Quick run command | `npx prisma validate && npm run lint` |
| Full suite command | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| TRT-01 | Clinical staff can create same-clinic patient treatments; archived patients rejected | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file |
| TRT-02 | Optional appointment/staff links validate same clinic, patient, active clinical role | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file |
| TRT-03 | Status transitions obey locked workflow and terminal states | static + manual smoke | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file |
| TRT-04 | Draft notes remain bounded, human-authored, and excluded from audit metadata | static + manual audit review | `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false` | no automated test file |

### Sampling Rate

- **Per task commit:** `npx prisma validate && npm run lint`
- **Per wave merge:** `npx prisma validate && npm run lint && npx tsc --noEmit --pretty false`
- **Phase gate:** Full suite green plus manual smoke for owner/dentist/assistant allowed access and receptionist/billing-admin denial.

### Wave 0 Gaps

- [ ] No automated test framework is installed; do not invent a Vitest/Playwright setup in Phase 6 unless project policy changes.
- [ ] Planner should include manual smoke/UAT steps for treatment create, same-clinic appointment link validation, clinical staff assignment validation, valid/invalid status transitions, terminal read-only behavior, and audit metadata redaction.
- [ ] No `typecheck` npm script exists; use `npx tsc --noEmit --pretty false`.

## Sources

### Primary (HIGH confidence)

- `.planning/phases/06-treatments/06-CONTEXT.md` - locked Phase 6 decisions, discretion areas, deferred scope.
- `.planning/REQUIREMENTS.md` - `TRT-01` through `TRT-04`.
- `.planning/STATE.md` - current project position, carry-forward decisions, validation constraints.
- `AGENTS.md` / `CLAUDE.md` - docs-first gate, stack, multi-tenant, RBAC, audit, AI-safety, UI rules.
- `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, `docs/AI_POLICY.md` - treatment scope, data model, privacy, audit, and AI prohibitions.
- `prisma/schema.prisma`, `prisma.config.ts`, `src/lib/db/prisma.ts`, `prisma/seed.ts` - current Prisma 7/PostgreSQL implementation.
- `src/lib/auth/capabilities.ts`, `src/lib/auth/require-capability.ts`, `src/lib/auth/current-clinic.ts` - existing RBAC and clinic context.
- `src/lib/audit/audit-log.ts` - existing redacted audit writer and sanitizer.
- `src/lib/patients/patients.ts`, `src/lib/appointments/appointments.ts`, `src/lib/appointments/lifecycle.ts`, `src/app/appointments/actions.ts` - local DAL/action/lifecycle patterns.
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - local version-matched Next Server Component data fetching docs.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - local version-matched Next DAL, server-only, and Server Action security docs.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - local version-matched authorization guidance.
- NPM registry via `npm view` and installed packages via `npm ls` - current dependency/version verification.

### Secondary (MEDIUM confidence)

- Next.js official docs: https://nextjs.org/docs/app/guides/data-security - DAL, `server-only`, Server Action security, authorization.
- Next.js official docs: https://nextjs.org/docs/app/guides/authentication - secure authorization via DAL and DTOs.
- Next.js official docs: https://nextjs.org/docs/app/getting-started/fetching-data - Server Component ORM/database guidance.
- Next.js official docs: https://nextjs.org/docs/app/getting-started/mutating-data - Server Actions, revalidation, redirects.
- Prisma official docs: https://www.prisma.io/docs/orm/prisma-schema/data-model/relations - relation fields and scalar foreign keys.
- Prisma official docs: https://www.prisma.io/docs/orm/prisma-schema/data-model/indexes - composite indexes and constraints.
- Prisma official docs: https://www.prisma.io/docs/orm/prisma-client/queries/transactions - transactional write patterns and keep-transactions-short guidance.

### Tertiary (LOW confidence)

- None used.

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH - verified from `package.json`, `npm ls`, `npm view`, and existing config.
- Architecture: HIGH - strongly supported by Phase 4/5 local DAL/action patterns and official Next data-security guidance.
- Pitfalls: HIGH - derived from locked tenant/RBAC/audit/AI constraints and existing appointment/patient implementation risks.
- Environment: HIGH - probed local Node, npm, Prisma CLI, Docker, PostgreSQL port, and `psql` availability.
- Validation: MEDIUM - current static commands are clear, but automated test tooling is intentionally absent.

**Research date:** 2026-04-27
**Valid until:** 2026-05-27 for project architecture; re-check package versions before dependency changes.
