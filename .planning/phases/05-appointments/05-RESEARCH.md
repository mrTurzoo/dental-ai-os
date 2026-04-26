# Phase 05: Appointments - Research

**Researched:** 2026-04-26
**Domain:** Next.js App Router scheduling workflows, Prisma/PostgreSQL data modeling, clinic-scoped RBAC, audit-safe appointment mutations
**Confidence:** HIGH

<user_constraints>

## User Constraints (from CONTEXT.md)

### Locked Decisions

1. Appointments navigation should default to a `/appointments` schedule page that shows a today-first agenda plus a compact near-term panel for the next 7 days.
2. Phase 5 should not introduce a week-grid calendar as the default view. A week/month calendar can be deferred until scheduling density proves it is needed.
3. Appointment lists should group primarily by scheduled time, not by chair, room, or provider. Assigned staff and chair/room may appear as row metadata and later filters.
4. Each appointment should have a dedicated detail page at `/appointments/[id]`.
5. Patient detail pages should show upcoming and recent appointment history once Phase 5 ships.
6. Appointment status enum should be exactly: `SCHEDULED`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`, `NO_SHOW`.
7. Rescheduling is a schedule change action, not a separate status.
8. Terminal MVP statuses are `COMPLETED`, `CANCELLED`, and `NO_SHOW`. Completed and cancelled appointments should not be edited in Phase 5 except through future correction workflows.
9. Use simple, explicit status transitions: scheduled/confirmed appointments can be cancelled, marked no-show, rescheduled, confirmed, or checked in; checked-in appointments can be completed.
10. Appointment creation requires an active same-clinic patient, scheduled start/end, short reason, and current clinic context. Assigned staff, chair-or-room, and operational notes are optional.
11. Scheduling should read clinic business hours and default appointment slot settings from Phase 1 clinic settings. Use default duration from settings, and reject appointments outside configured business hours. No override workflow in Phase 5.
12. Archived patients cannot receive new appointments.
13. If assigned staff or chair/room is provided, prevent overlapping active appointments for that same assigned staff member or room. Do not build broader chair optimization or waitlist logic.
14. Appointment notes are short operational notes only. They must not become clinical treatment notes, rich medical history, or AI summaries.
15. `appointments.read` gates schedule list/detail views and patient-linked appointment panels.
16. `appointments.write` gates create, reschedule, cancel, and status update workflows.
17. Appointment write access stays narrow in MVP: clinic owners and receptionists can write appointments; dentists and assistants are read-only unless the capability map is intentionally changed later.
18. Billing admins should not gain appointment visibility by default in Phase 5 unless a later billing workflow explicitly needs it.
19. Audit events are required for appointment created, updated, rescheduled, cancelled, and status-changed actions.
20. Audit metadata for appointment actions must be minimal and redacted: changed field names, previous/new status tokens, and safe correlation IDs only. Do not store patient names, reason text, notes, room names, or full appointment snapshots in audit metadata.

### Claude's Discretion

1. Route component breakdown and exact UI component organization, as long as the schedule remains today-first, compact, responsive, and role-aware.
2. Appointment form layout and field ordering, as long as required fields and same-clinic validation are preserved.
3. Exact enum/helper names for lifecycle checks, as long as the status semantics above remain unchanged.
4. Empty-state, success, and validation copy, as long as it stays operational and does not imply unshipped reminders, online booking, treatment, or billing automation.

### Deferred Ideas (OUT OF SCOPE)

1. Week/month grid calendar UX.
2. Patient self-booking or online booking portal.
3. Waitlist, room/chair optimization, or automatic schedule suggestions.
4. Automated reminders, confirmations by SMS/email, or notification delivery.
5. Appointment-driven treatment creation.
6. Appointment-driven billing creation.
7. AI appointment summaries or scheduling assistant behavior.
8. Audit log browsing UI.

</user_constraints>

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| APT-01 | Authorized staff can create appointments linked to valid clinic and patient. | Add `Appointment` model with `clinicId`, require `appointments.write`, validate active same-clinic patient, read current clinic context server-side, audit created event. |
| APT-02 | Authorized staff can reschedule, cancel, update appointment status. | Implement lifecycle helpers, terminal-status guards, overlap validation, redacted audit events, and separate mutation paths for reschedule, cancel, and status changes. |
| APT-03 | Staff can view daily and near-term schedules scoped to current clinic. | Build `/appointments` as a Server Component backed by clinic-scoped DAL queries for today's agenda and the next 7 days; gate all views with `appointments.read`. |
| APT-04 | Appointment workflows validate same-clinic ownership across related records. | All patient, appointment, staff membership, and clinic settings lookups must include `clinicId` from `getCurrentClinicContext`; never trust form-provided tenant IDs. |

</phase_requirements>

## Project Constraints (from CLAUDE.md / AGENTS.md)

- `CLAUDE.md` delegates to `AGENTS.md`; AGENTS is the operative project guide.
- Read version-matched Next.js docs in `node_modules/next/dist/docs/` before framework-level recommendations.
- Documentation is a hard gate: `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, and `docs/AI_POLICY.md` must remain aligned before code changes.
- Required module order places Appointments after Patient CRM; Phase 5 is the correct next module.
- Stack is Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui patterns, PostgreSQL, Prisma, and OpenAI API for later AI modules.
- Prefer Server Components by default; use Client Components only for interactivity such as forms using `useActionState`.
- Every clinic-owned record must include `clinicId`; tenant boundaries must be explicit in schema, queries, business logic, and UI flows.
- Use demo/mock data only. Do not include real patient data in seeds, tests, fixtures, screenshots, prompts, or logs.
- Appointment routes and actions require RBAC. `appointments.read` gates views; `appointments.write` gates create/update/reschedule/cancel/status mutations.
- Audit appointment actions without storing patient names, appointment reasons, notes, room names, or full snapshots in audit metadata.
- AI behavior is out of scope for Phase 5. Do not add AI appointment summaries or scheduling suggestions.
- UI should remain a clean, light, dense-but-readable healthcare SaaS interface using existing component conventions.
- After code changes, run lint and typecheck where available; current typecheck has an existing generated `.next/dev/types` blocker noted below.

## Summary

Phase 5 should be planned as a tenant-safe scheduling module, not a full calendar product. The implementation should start with a Prisma `Appointment` model, status enum, same-clinic validation helpers, and a server-only appointment DAL. UI should then sit on top of those primitives with thin Server Actions and a today-first schedule page.

The safest architecture is to keep all authorization and ownership checks near the data source. Forms and pages may hide unavailable actions, but Server Actions are direct POST endpoints, so every mutation must call server-side capability checks and same-clinic validation again. Appointment creation and updates should never accept `clinicId` from the client.

**Primary recommendation:** add the appointment schema, validation, lifecycle helpers, and server-only DAL first; then build `/appointments`, appointment detail, forms/actions, and patient-detail integration from those stable primitives.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.2.4 | App Router pages, Server Components, Server Actions | Existing project framework; local docs confirm async `params`/`searchParams` and Server Action security expectations. |
| React | 19.2.4 | UI rendering and form state hooks | Existing framework pair for Next 16. |
| Prisma | 7.8.0 | Schema, migrations, typed database access | Existing ORM; current schema and config use Prisma 7 conventions. |
| `@prisma/client` | 7.8.0 | Typed query client | Existing DAL pattern depends on generated Prisma types. |
| `@prisma/adapter-pg` | 7.8.0 | PostgreSQL adapter | Existing Prisma 7 PostgreSQL adapter. |
| `pg` | 8.20.0 | PostgreSQL driver | Existing DB driver. |
| Zod | 4.3.6 | Server input validation | Existing validations use Zod; forms should follow this pattern. |
| `server-only` | 0.0.1 | Server-only module boundary | Existing auth, audit, and patient DAL modules use it to prevent client imports. |
| Tailwind CSS | 4.x | Styling | Existing project styling system. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| ESLint CLI | existing | Lint validation | Use `npm run lint`; Next 16 removed `next lint`. |
| TypeScript | 5.9.3 | Static checking | Use `npx tsc --noEmit --pretty false` after resolving the current generated `.next/dev/types` issue. |
| shadcn/ui patterns | local components | Forms, buttons, tables, layout primitives | Use existing component style; avoid adding a calendar dependency for Phase 5. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Today-first agenda | Week/month scheduler library | More UI weight and complexity; explicitly deferred by user decision. |
| Optional `chairOrRoom` string | Dedicated room/chair table | More normalized, but Phase 5 only needs optional metadata and overlap protection for the same room token. |
| App-level overlap query | PostgreSQL exclusion constraint | DB constraint is stronger against concurrency races but requires raw SQL/extension planning; app-level validation is sufficient for MVP if limitation is documented. |
| Adding a date/time library | Bounded local helper using `Intl` | New dependency is not justified yet; clinic-time conversion must still be isolated and tested because native `Date` is UTC-oriented. |

**Installation:**

No new runtime dependencies are recommended for Phase 5.

```bash
npx prisma migrate dev --name add-appointments
npx prisma generate
```

**Version verification:** Checked with `npm view` on 2026-04-26.

| Package | Verified Version | Publish Date |
|---------|------------------|--------------|
| `next` | 16.2.4 | 2026-04-15 |
| `prisma` | 7.8.0 | 2026-04-22 |
| `@prisma/client` | 7.8.0 | 2026-04-22 |
| `@prisma/adapter-pg` | 7.8.0 | 2026-04-22 |
| `pg` | 8.20.0 | 2026-03-04 |
| `zod` | 4.3.6 | 2026-01-22 |

## Architecture Patterns

### Recommended Project Structure

```text
prisma/
├── schema.prisma                  # Appointment model, enum, relations, indexes
└── seed.ts                        # Synthetic appointment examples only

src/
├── app/
│   ├── appointments/
│   │   ├── actions.ts             # Thin Server Actions, no business logic leakage
│   │   ├── page.tsx               # Today agenda + next 7 days panel
│   │   ├── new/page.tsx           # Create form page
│   │   └── [id]/page.tsx          # Detail page with role/status-aware actions
│   └── patients/[id]/page.tsx     # Upcoming/recent appointment panels
├── lib/
│   ├── appointments/
│   │   ├── appointments.ts        # Server-only DAL and mutation functions
│   │   ├── lifecycle.ts           # Status transition helpers
│   │   └── scheduling.ts          # Business-hours, duration, overlap helpers
│   └── validations/
│       └── appointment.ts         # Zod schemas and field constraints
```

### Pattern 1: Appointment Data Model

**What:** Add a clinic-owned appointment table with explicit relations to clinic, patient, optional assigned staff membership, and creator membership.

**When to use:** Plan 05-01 before any UI or Server Action work.

**Example:**

```prisma
enum AppointmentStatus {
  SCHEDULED
  CONFIRMED
  CHECKED_IN
  COMPLETED
  CANCELLED
  NO_SHOW
}

model Appointment {
  id                        String            @id @default(cuid())
  clinicId                  String
  patientId                 String
  assignedStaffMembershipId String?
  createdByMembershipId     String
  scheduledStartAt          DateTime
  scheduledEndAt            DateTime
  status                    AppointmentStatus @default(SCHEDULED)
  reason                    String
  chairOrRoom               String?
  notes                     String?
  cancelledAt               DateTime?
  createdAt                 DateTime          @default(now())
  updatedAt                 DateTime          @updatedAt

  clinic                  Clinic           @relation(fields: [clinicId], references: [id], onDelete: Restrict)
  patient                 Patient          @relation(fields: [patientId], references: [id], onDelete: Restrict)
  assignedStaffMembership StaffMembership? @relation("AssignedAppointmentStaff", fields: [assignedStaffMembershipId], references: [id], onDelete: SetNull)
  createdByMembership     StaffMembership  @relation("CreatedAppointmentStaff", fields: [createdByMembershipId], references: [id], onDelete: Restrict)

  @@index([clinicId])
  @@index([clinicId, scheduledStartAt])
  @@index([clinicId, scheduledStartAt, scheduledEndAt])
  @@index([clinicId, status, scheduledStartAt])
  @@index([clinicId, patientId, scheduledStartAt])
  @@index([clinicId, assignedStaffMembershipId, scheduledStartAt])
  @@index([clinicId, chairOrRoom, scheduledStartAt])
  @@index([clinicId, createdByMembershipId])
}
```

Add inverse relation fields on `Clinic`, `Patient`, and `StaffMembership`. Keep `chairOrRoom` as an optional short normalized string for Phase 5; do not create room/chair inventory tables yet.

### Pattern 2: Same-Clinic Validation in the DAL

**What:** Validate every related record against the current clinic before writes.

**When to use:** Create, update, reschedule, cancel, status update, and detail/list loading.

**Example:**

```ts
import "server-only";

const access = await requireCapability("appointments.write");

const patient = await prisma.patient.findFirst({
  where: {
    id: input.patientId,
    clinicId: access.clinicId,
    status: "ACTIVE",
  },
  select: { id: true },
});

if (!patient) {
  return { ok: false, fieldErrors: { patientId: ["Select an active patient in this clinic."] } };
}
```

Use `findFirst`/`updateMany` with `clinicId` filters rather than ID-only access. Never accept or persist a client-submitted clinic ID.

### Pattern 3: Lifecycle Helpers

**What:** Keep status transition rules in one helper module so pages, actions, and tests cannot drift.

**When to use:** Plan 05-02 before Server Actions branch into separate create/reschedule/cancel/status paths.

**Example:**

```ts
const terminalStatuses = new Set(["COMPLETED", "CANCELLED", "NO_SHOW"] as const);

const allowedTransitions = {
  SCHEDULED: ["CONFIRMED", "CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED", "NO_SHOW"],
  CHECKED_IN: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
} as const;

export function canTransitionAppointmentStatus(from: AppointmentStatus, to: AppointmentStatus) {
  return allowedTransitions[from].includes(to as never);
}

export function canRescheduleAppointment(status: AppointmentStatus) {
  return !terminalStatuses.has(status as never);
}
```

Rescheduling must update `scheduledStartAt`/`scheduledEndAt` and preserve status; it must not introduce a `RESCHEDULED` status.

### Pattern 4: Business Hours and Slot Settings

**What:** Read `ClinicSettings.businessHoursJson` and `appointmentSlotDefaultsJson`, parse them with existing schemas, and validate scheduled intervals in clinic local time.

**When to use:** Appointment create and reschedule.

**Implementation notes:**

- Default duration comes from `appointmentSlotDefaultsJson.durationMinutes`.
- Reject `scheduledEndAt <= scheduledStartAt`.
- Reject appointments on closed days.
- Reject appointments starting before configured open time or ending after configured close time.
- Use clinic timezone from `getCurrentClinicContext`/settings, not server timezone.
- Prefer date and time form fields labeled as clinic time, then convert in a small isolated server helper.
- Native `Date` is UTC-oriented; conversion from clinic-local wall time to UTC needs tests around day boundaries. Keep the helper bounded to this use case.

### Pattern 5: Overlap Validation

**What:** Check active appointment overlaps for assigned staff and chair/room on the server.

**When to use:** Create and reschedule when either optional assignment field is present.

**Example:**

```ts
const activeAppointmentStatuses = ["SCHEDULED", "CONFIRMED", "CHECKED_IN"] as const;

const overlappingStaffAppointment = assignedStaffMembershipId
  ? await prisma.appointment.findFirst({
      where: {
        clinicId,
        id: existingAppointmentId ? { not: existingAppointmentId } : undefined,
        assignedStaffMembershipId,
        status: { in: activeAppointmentStatuses },
        scheduledStartAt: { lt: proposedEndAt },
        scheduledEndAt: { gt: proposedStartAt },
      },
      select: { id: true },
    })
  : null;
```

Run a separate query for `chairOrRoom` when provided. Do not rely on the UI to prevent conflicts.

### Pattern 6: Thin Server Actions

**What:** Server Actions parse `FormData`, delegate to `src/lib/appointments`, write redacted audit events, revalidate affected paths, then redirect or return field errors.

**When to use:** Create, edit details, reschedule, cancel, and status update forms/buttons.

**Example:**

```ts
"use server";

import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAuditLog } from "@/lib/audit/audit-log";
import { createAppointment } from "@/lib/appointments/appointments";

export async function createAppointmentAction(_prevState: FormState, formData: FormData) {
  const result = await createAppointment(formData);

  if (!result.ok) {
    return result;
  }

  await writeAuditLog({
    clinicId: result.clinicId,
    actorMembershipId: result.actorMembershipId,
    action: "appointment.created",
    entityType: "appointment",
    entityId: result.appointmentId,
    metadata: { changedFields: ["patientId", "scheduledStartAt", "scheduledEndAt", "reason"] },
  });

  revalidatePath("/appointments");
  revalidatePath(`/appointments/${result.appointmentId}`);
  revalidatePath(`/patients/${result.patientId}`);
  redirect(`/appointments/${result.appointmentId}?created=1`);
}
```

Audit metadata must include field names/status tokens only. Do not include appointment reason, notes, patient names, room names, or full snapshots.

## UI Planning Guidance

### `/appointments`

- Server Component gated by `appointments.read`.
- Default today-first agenda, grouped by scheduled time.
- Include a compact near-term panel for the next 7 days.
- Row metadata may include patient display name, status, time range, assigned staff, and chair/room for authorized staff.
- Do not add week/month grid navigation in Phase 5.
- Show create action only when the current membership has `appointments.write`.

### `/appointments/[id]`

- Dedicated detail page gated by `appointments.read`.
- Show appointment status, time range, patient link, optional staff/chair metadata, short reason, and operational notes.
- Render action controls based on both role and lifecycle state.
- Terminal appointments should be read-only in MVP.

### Create/Edit/Reschedule Flows

- Use client form components only where needed for `useActionState`, pending states, or lightweight field interactivity.
- Required create fields: active same-clinic patient, scheduled start/end or start plus default duration, short reason.
- Optional fields: assigned staff membership, chair/room, operational notes.
- Do not expose `clinicId` as a form field.
- Validate same-clinic ownership on the server even if selects are pre-filtered.

### Patient Detail Integration

- Replace the Phase 4 appointment readiness panel with upcoming and recent appointment panels.
- Gate panels with `appointments.read`; billing admins should not see appointments by default.
- Upcoming should prioritize future active appointments.
- Recent can include past or terminal appointments, compactly displayed.

### Dashboard Integration

- Update dashboard readiness from "foundation ready" to actual appointment availability.
- Add appointment quick links only after route implementation exists.
- Keep quick actions role-aware: read link for readers, create link only for writers.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| RBAC and clinic context | Custom role checks in pages | Existing `requireCapability` and capability map | Keeps role semantics consistent and prevents UI-only authorization. |
| Audit persistence/redaction | Ad hoc audit inserts | Existing `writeAuditLog` sanitizer | Centralized metadata whitelist prevents sensitive leakage. |
| Full calendar scheduling | Custom week/month calendar | Today-first agenda and 7-day panel | User explicitly deferred grid calendar UX. |
| Waitlist/optimization | Auto-chair/provider suggestions | Simple overlap validation | Optimization is out of scope and easy to overbuild. |
| Reminder delivery | Email/SMS background workflow | No reminders in Phase 5 | Deferred feature with privacy and delivery complexity. |
| Treatment/billing creation | Cross-module automation | Appointment-only workflows | Deferred by scope; avoids coupling modules prematurely. |
| UI-only overlap prevention | Disabled slots only | Server-side overlap queries | Users can bypass UI; Server Actions are direct POST endpoints. |

**Key insight:** the risky parts of Phase 5 are not rendering an appointment list; they are tenant ownership, lifecycle correctness, audit redaction, settings-based validation, and server-side conflict checks.

## Common Pitfalls

### Pitfall 1: ID-Only Queries

**What goes wrong:** A valid appointment, patient, or staff ID from another clinic is accepted.
**Why it happens:** Querying by `id` alone instead of `id + clinicId`.
**How to avoid:** Every appointment DAL query must include `clinicId: access.clinicId`; relation validation must use same-clinic filters.
**Warning signs:** `findUnique({ where: { id } })` in appointment mutations.

### Pitfall 2: Archived Patient Scheduling

**What goes wrong:** Archived patients can receive new appointments.
**Why it happens:** Create form only filters active patients, but mutation does not re-check status.
**How to avoid:** Server mutation must require `PatientStatus.ACTIVE`.
**Warning signs:** Patient lookup selects only `{ id: true, clinicId: true }`.

### Pitfall 3: Server Timezone Business-Hours Checks

**What goes wrong:** Appointments are accepted or rejected based on the server timezone instead of clinic timezone.
**Why it happens:** Using `Date#getDay()` or `Date#getHours()` directly.
**How to avoid:** Derive weekday/time with the clinic timezone via an isolated helper and test day-boundary cases.
**Warning signs:** `getDay()`, `getHours()`, or string slicing of ISO timestamps in scheduling validation.

### Pitfall 4: Reschedule as Status

**What goes wrong:** A seventh appointment status appears or status history becomes ambiguous.
**Why it happens:** Treating rescheduling as lifecycle state instead of a schedule mutation.
**How to avoid:** Preserve status on reschedule and audit action `appointment.rescheduled` with changed field names only.
**Warning signs:** `RESCHEDULED` enum value or status transition to rescheduled.

### Pitfall 5: Terminal Appointment Edits

**What goes wrong:** Completed/cancelled/no-show appointments can be modified through direct POST.
**Why it happens:** UI hides buttons but Server Actions do not enforce lifecycle guards.
**How to avoid:** DAL mutation must reject terminal statuses before update.
**Warning signs:** Action files contain terminal checks but DAL update path does not.

### Pitfall 6: Audit Data Leakage

**What goes wrong:** Audit metadata stores patient names, reasons, notes, room names, or full appointment snapshots.
**Why it happens:** Reusing form data as audit metadata.
**How to avoid:** Audit only action name, entity ID, changed field names, status tokens, and safe correlation IDs.
**Warning signs:** `metadata: input`, `metadata: appointment`, or room/reason/notes fields in audit calls.

### Pitfall 7: Overlap Race Assumptions

**What goes wrong:** Two near-simultaneous requests create conflicting appointments.
**Why it happens:** Application-level overlap checks are not a database exclusion constraint.
**How to avoid:** Use a transaction for validation/write and document that high-concurrency hard guarantees would require a raw PostgreSQL exclusion constraint in a later phase.
**Warning signs:** Overlap check only runs in the browser or outside the mutation path.

## Code Examples

Verified patterns from current repo and local Next.js docs:

### Server-Only Appointment DAL Shape

```ts
import "server-only";

import { prisma } from "@/lib/db/prisma";
import { requireCapability } from "@/lib/auth/require-capability";

export async function listTodaySchedule() {
  const access = await requireCapability("appointments.read");

  return prisma.appointment.findMany({
    where: {
      clinicId: access.clinicId,
      scheduledStartAt: {
        gte: startOfTodayInClinicTime,
        lt: startOfTomorrowInClinicTime,
      },
    },
    orderBy: [{ scheduledStartAt: "asc" }],
    select: appointmentListSelect,
  });
}
```

### Same-Clinic Staff Assignment Check

```ts
const assignedStaff = input.assignedStaffMembershipId
  ? await prisma.staffMembership.findFirst({
      where: {
        id: input.assignedStaffMembershipId,
        clinicId: access.clinicId,
        status: "ACTIVE",
      },
      select: { id: true },
    })
  : null;

if (input.assignedStaffMembershipId && !assignedStaff) {
  return { ok: false, fieldErrors: { assignedStaffMembershipId: ["Select active staff in this clinic."] } };
}
```

### Redacted Status Audit

```ts
await writeAuditLog({
  clinicId: result.clinicId,
  actorMembershipId: result.actorMembershipId,
  action: "appointment.status_changed",
  entityType: "appointment",
  entityId: result.appointmentId,
  metadata: {
    previousStatus: result.previousStatus,
    newStatus: result.newStatus,
    changedFields: ["status"],
  },
});
```

### Next.js Page Signatures

```tsx
export default async function AppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const appointment = await getAppointmentDetail(id);

  return <AppointmentDetail appointment={appointment} />;
}
```

Next 16 local docs and current app code both use async `params`/`searchParams`.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Sync `params`/`searchParams` in App Router pages | Promise-based `params`/`searchParams` | Next 15/16 transition; sync compatibility removed in Next 16 | Appointment routes must use async prop handling. |
| `next lint` | ESLint CLI via `npm run lint` | Next 16 | Validation commands should use existing `next lint` replacement script. |
| Page-level auth only | DAL/action-level authorization | Current Next data security guidance | Appointment Server Actions must authorize directly; hidden UI controls are not enough. |
| Client-side mutation logic | Server Actions plus server-only DAL | Current App Router pattern | Forms can use Client Components for state, but business logic stays server-side. |
| Prisma 6 implicit config assumptions | Prisma 7 with `prisma.config.ts` | Current repo | Migrations/generate should respect the repo's Prisma config. |

**Deprecated/outdated:**

- Week/month calendar as default: out of scope for this phase.
- `RESCHEDULED` status: explicitly rejected by user decisions.
- Billing admin appointment visibility: rejected for Phase 5 unless later billing workflow changes scope.
- AI appointment summaries: deferred and disallowed by AI policy for this phase.

## Open Questions

1. **How should `chairOrRoom` be normalized?**
   - What we know: user allows optional chair-or-room metadata and same-room overlap prevention.
   - What's unclear: whether clinics need canonical chair inventories later.
   - Recommendation: store a short trimmed string in Phase 5 and compare normalized tokens for overlap; defer inventory tables.

2. **How should clinic-local date/time input be converted to UTC?**
   - What we know: clinic settings include timezone and business hours; native `Date` is UTC-oriented.
   - What's unclear: whether the project wants a date/time dependency later.
   - Recommendation: implement a small isolated helper for clinic-local date/time fields now, validate with `Intl`, and add tests/manual checks around day boundaries. Revisit a dedicated timezone library only if recurrence, reminders, or multi-location complexity arrives.

3. **Should dentists or assistants write appointments?**
   - What we know: PRD use cases mention clinical staff may participate, but Phase 5 locked decision says dentists/assistants are read-only in MVP.
   - What's unclear: whether docs will later broaden appointment write access.
   - Recommendation: obey the locked capability map for Phase 5; owners and receptionists write, dentists/assistants read, billing admins no visibility.

4. **Is a database-level overlap constraint needed now?**
   - What we know: Phase 5 requires overlap prevention for assigned staff and room when provided.
   - What's unclear: expected concurrent scheduling volume.
   - Recommendation: use transactional app-level validation for MVP; document that hard concurrency guarantees need a future raw PostgreSQL exclusion constraint.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Next 16 development/build | Yes | v22.20.0 | None needed |
| npm | Scripts/package metadata | Yes | 11.13.0 | None needed |
| Next.js local docs | Framework guidance | Yes | 16.2.4 | Official docs if local docs missing |
| Prisma CLI | Migration/schema validation | Yes | 7.8.0 | None needed |
| PostgreSQL on localhost:5432 | Migrations, seed, DB smoke tests | No | Not reachable | Start local DB or point `DATABASE_URL` at an available PostgreSQL instance |
| `psql`/`pg_isready` | DB diagnostics | No | Not on PATH | Use Prisma commands, Docker, or PowerShell `Test-NetConnection` |
| Docker CLI | Optional local PostgreSQL fallback | Yes | 29.4.0 | External PostgreSQL |
| ESLint | Lint validation | Yes | Existing script passed | None needed |
| TypeScript typecheck | Static validation | Partially blocked | 5.9.3 | Fix/regenerate stale `.next/dev/types` before enforcing |

**Missing dependencies with no fallback:**

- A running PostgreSQL database is required before applying migrations, seeding appointments, or running DB-backed smoke checks.

**Missing dependencies with fallback:**

- `psql`/`pg_isready` are not on PATH; use Prisma validation/migration output or Docker/PowerShell connectivity checks.
- `npx tsc --noEmit --pretty false` currently fails on generated `.next/dev/types` syntax errors before app type errors are reachable. Planner should include a Wave 0 cleanup/regeneration step before making typecheck a hard gate.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | No automated test framework installed yet; use lint, Prisma validation, static guards, and manual smoke checks for Phase 5. |
| Config file | None detected for Vitest/Jest/Playwright. |
| Quick run command | `npm run lint && npx prisma validate` |
| Full suite command | `npm run lint && npx prisma validate && npx tsc --noEmit --pretty false` after resolving the generated `.next/dev/types` blocker |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| APT-01 | Authorized staff create appointments linked to active same-clinic patients. | static + manual DB smoke | `npx prisma validate && rg "model Appointment|enum AppointmentStatus|createdByMembershipId|patientId" prisma/schema.prisma` | No, Wave 0/Plan 05-01 |
| APT-02 | Authorized staff reschedule, cancel, and update statuses with lifecycle guards. | static + manual UI smoke | `rg "canTransitionAppointmentStatus|canRescheduleAppointment|cancelAppointment|rescheduleAppointment|appointment.status_changed" src/lib src/app` | No, Wave 0/Plan 05-02 |
| APT-03 | Daily and near-term schedules are scoped to current clinic. | static + manual UI smoke | `rg "appointments.read|scheduledStartAt|nearTerm|list.*Schedule" src/lib src/app/appointments` | No, Wave 0/Plan 05-03 |
| APT-04 | Same-clinic ownership is validated across related records. | static + manual DB smoke | `rg "clinicId: access\\.clinicId|PatientStatus\\.ACTIVE|assignedStaffMembershipId|updateMany|findFirst" src/lib/appointments` | No, Wave 0/Plan 05-01 |

### Sampling Rate

- **Per task commit:** `npm run lint && npx prisma validate`
- **Per wave merge:** Add `npx tsc --noEmit --pretty false` after fixing stale generated `.next/dev/types`; run DB-backed smoke if PostgreSQL is available.
- **Phase gate:** Lint green, Prisma schema valid, typecheck unblocked/green, manual UAT for RBAC, lifecycle, settings validation, overlap validation, and audit redaction.

### Wave 0 Gaps

- [ ] Resolve current generated `.next/dev/types` syntax errors so `npx tsc --noEmit --pretty false` can become a reliable gate.
- [ ] Add appointment static guards or targeted tests once `src/lib/appointments` exists.
- [ ] Ensure PostgreSQL is reachable before migration, seed, or DB-backed smoke validation.
- [ ] Create manual smoke checklist covering owner/receptionist write access, dentist/assistant read-only access, billing admin appointment denial, archived-patient rejection, outside-hours rejection, overlap rejection, terminal-status guards, and redacted audit metadata.

## Sources

### Primary (HIGH confidence)

- `.planning/phases/05-appointments/05-CONTEXT.md` - locked Phase 5 decisions, discretion, deferred scope.
- `.planning/REQUIREMENTS.md` - APT-01 through APT-04 requirements.
- `.planning/STATE.md` - project history and completed phase context.
- `.planning/ROADMAP.md` - Phase 5 goal, dependencies, plans, success criteria.
- `docs/PRD.md` - product and module expectations.
- `docs/MVP_SCOPE.md` - MVP boundaries and out-of-scope features.
- `docs/DATA_MODEL.md` - schema guidance and appointment entity expectations.
- `docs/SECURITY.md` - RBAC, privacy, audit, tenant isolation.
- `docs/AI_POLICY.md` - AI out-of-scope and safety boundaries.
- `AGENTS.md` - project constraints and implementation rules.
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data access and DAL guidance.
- `node_modules/next/dist/docs/01-app/01-getting-started/07-mutating-data.md` - Server Actions, forms, revalidation, redirects.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - authorization placement guidance.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - server-only DAL, Server Action authorization warnings, DTO minimization.
- `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md` - Next 16 async request APIs and lint changes.
- Current code: `prisma/schema.prisma`, `src/lib/auth/*`, `src/lib/audit/audit-log.ts`, `src/lib/patients/patients.ts`, `src/app/patients/actions.ts`, `src/app/patients/page.tsx`, `src/app/patients/[id]/page.tsx`, `src/lib/validations/clinic-settings.ts`.
- npm registry metadata checked with `npm view` for package versions and publish dates.

### Secondary (MEDIUM confidence)

- Environment probes: `node --version`, `npm --version`, `npx prisma --version`, `npx prisma validate`, `npm run lint`, `npx tsc --noEmit --pretty false`, PowerShell PostgreSQL connectivity checks, Docker CLI version.

### Tertiary (LOW confidence)

- None. No unverified web-search-only claims were used.

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH - verified from `package.json`, npm registry metadata, local Prisma/Next commands, and local Next docs.
- Architecture: HIGH - follows existing auth, audit, patient DAL, Server Action, and Prisma schema patterns.
- Appointment model: HIGH - directly supported by docs, context decisions, and existing data model conventions.
- RBAC/audit constraints: HIGH - locked by context and implemented via existing capability/audit modules.
- Business-hours/timezone helper: MEDIUM - requirements are clear, but native JavaScript clinic-local-to-UTC conversion needs careful isolated implementation and validation.
- Overlap prevention: MEDIUM - application-level overlap checks satisfy MVP behavior but do not fully eliminate concurrent write races without a future database-level constraint.

**Research date:** 2026-04-26
**Valid until:** 2026-05-03 for package/version guidance; 2026-05-26 for architecture guidance unless project constraints change.
