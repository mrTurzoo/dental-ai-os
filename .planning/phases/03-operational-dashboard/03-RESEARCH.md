# Phase 3: Operational Dashboard - Research

**Researched:** 2026-04-25
**Domain:** Next.js App Router server-first dashboard, clinic-scoped DAL, capability-based RBAC
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
## Implementation Decisions

### Role-Specific Dashboard Content
- **D-01:** The dashboard must render a role-specific operational snapshot for each MVP role: `CLINIC_OWNER`, `DENTIST`, `RECEPTIONIST`, `DENTAL_ASSISTANT`, and `BILLING_ADMIN`.
- **D-02:** Role queue priorities should map to each role's real future workflow: owner sees clinic setup, staff, and admin readiness; dentist sees clinical work readiness; receptionist sees schedule and patient intake readiness; dental assistant sees treatment support readiness; billing admin sees billing readiness.
- **D-03:** Role-specific snapshots may include empty states and readiness states, but must not imply downstream workflows are usable before their phase ships.

### Real Data And Empty States
- **D-04:** Phase 3 must show real zero or empty states only. Do not add synthetic placeholder dashboard metrics for patient, appointment, treatment, billing, AI, or audit data.
- **D-05:** Use zero/null-safe summary fields only when a real schema model exists. If the schema/model does not exist yet, expose a readiness status instead of a fake count.
- **D-06:** Module readiness messaging should be honest and operational, for example "Patient CRM not started" or "0 active records" only when the underlying model exists and the count is real.

### Dashboard Layout
- **D-07:** The dashboard should use a dense clinic operations layout: clinic/header context, compact KPI or summary row, role queues, and module readiness/status panels.
- **D-08:** The UI should feel like a professional, light healthcare SaaS workspace built for scanning and repeated daily use, not a marketing page, broad analytics product, or oversized empty dashboard.
- **D-09:** Avoid nested card bloat and over-fragmented panels; keep the screen compact, responsive, and high-signal.

### Permission And Navigation Behavior
- **D-10:** Dashboard sections should be visible only when the current role has the relevant capability. Do not show disabled/locked teaser sections to roles that lack access.
- **D-11:** Link only to working routes in Phase 3, such as Clinic Settings and Staff Roles when the current role is permitted. Future modules should appear as readiness text only, not clickable routes.
- **D-12:** The dashboard query layer and UI must reuse the existing `ACTIVE` membership-backed clinic context and static capability model instead of introducing ad hoc role checks.

### Claude's Discretion
- Exact dashboard DTO shape, as long as it is server-only, clinic-scoped, role-aware, and returns only safe minimal data.
- Exact wording for readiness and empty-state labels, as long as it stays honest, operational, and does not imply unavailable modules are clickable or active.
- Exact UI component breakdown and Tailwind composition, as long as the layout follows the dense operational direction and existing light healthcare SaaS style.

### Deferred Ideas (OUT OF SCOPE)
- Patient CRM records, search, list, detail, and archive workflows - Phase 4
- Appointment scheduling, status changes, and schedule queues - Phase 5
- Treatment records and clinical workflow states - Phase 6
- Billing records, line items, totals, and financial workflows - Phase 7
- AI draft assistant requests and review states - Phase 8
- Read-only audit log UI and filtering - Phase 9
- Clickable coming-soon pages for unavailable modules - deferred unless explicitly planned later
- Predictive analytics, charts, and complex drill-down reporting - excluded from MVP dashboard scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| DASH-01 | Staff member sees a clinic-scoped dashboard after sign-in | Replace `src/app/page.tsx` with a Server Component dashboard that loads `getCurrentClinicContext()` through a dashboard DAL and fails closed when no `ACTIVE` membership resolves. |
| DASH-02 | Dashboard shows near-term appointments and work queues appropriate to the current role | Since `Appointment` does not exist yet, render role-specific readiness/work-queue DTO items derived from capabilities and honest module readiness text, not appointment rows or fake queues. |
| DASH-03 | Dashboard shows accurate clinic-scoped counts for patients, treatments, billing records, and pending review work | Current schema has no `Patient`, `Treatment`, `BillingRecord`, or `AiArtifact`; Phase 3 must not emit fake zero counts for those. It may show real clinic/staff/settings/audit summary fields and readiness statuses for unavailable modules. |
</phase_requirements>

## Project Constraints (from CLAUDE.md / AGENTS.md)

- `CLAUDE.md` delegates to `AGENTS.md`; `AGENTS.md` is the active repository instruction source.
- Read version-matched Next.js docs in `node_modules/next/dist/docs/` before framework-level implementation.
- Documentation is a hard gate: keep `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, and `docs/AI_POLICY.md` aligned before feature code.
- Required module order is clinic settings, staff roles, dashboard, patient CRM, appointments, treatments, billing, AI assistant, audit logs.
- Use Next.js App Router, TypeScript strict mode, Tailwind CSS, shadcn/ui patterns, PostgreSQL, Prisma, and OpenAI API when AI phase arrives.
- Prefer Server Components. Use Client Components only for browser-only interactivity.
- Keep code modular and domain-oriented; prefer server-only DAL modules, typed utilities, and reusable domain boundaries.
- Every clinic-owned record must include `clinicId`; enforce clinic isolation in data access, business logic, and UI.
- Use demo/mock data only; no real patient data in seeds, fixtures, tests, screenshots, prompts, or logs.
- Do not log patient-sensitive information. Minimize sensitive fields in server logs, client logs, analytics, traces, and error payloads.
- Enforce RBAC for all staff-facing product areas using least privilege.
- Audit logging is required for patient, appointment, billing, treatment, and AI actions when those modules exist.
- AI is out of scope for Phase 3 and must remain draft-only, human-reviewed, non-diagnostic when implemented later.
- Dashboard UI must be clean, light, dense, responsive, professional, and avoid nested card bloat or oversized empty layouts.
- After code changes in later execution, run lint and typecheck where available.

## Summary

Phase 3 should not be planned as a data-model expansion or analytics build. The current real queryable models are `Clinic`, `ClinicSettings`, `User`, `StaffMembership`, and `AuditLog`; the dashboard must derive all displayed facts from those models and use honest readiness states for patient, appointment, treatment, billing, AI, and audit-log UI modules that have not shipped yet.

The implementation should add a server-only dashboard DAL under `src/lib/dashboard/`, return a narrow DTO to `src/app/page.tsx`, and drive visibility from the existing `ACTIVE` membership context plus `capabilitiesByRole`. The page should replace the starter Next.js home screen with a dense operational workspace, but should not introduce global app shell redesign, fake downstream records, clickable coming-soon routes, broad analytics, client-side data fetching, or direct Prisma access in UI components.

**Primary recommendation:** Build `getDashboardOverview()` as the single server-only contract for Phase 3, using existing capability guards and returning real clinic/staff/settings/audit facts plus role-specific readiness queues.

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `next` | Installed/current: `16.2.4`; registry modified 2026-04-18 | App Router, Server Components, route rendering | Repo-standard framework; local docs explicitly recommend Server Component data fetching plus DAL for new projects. |
| `react` / `react-dom` | Installed: `19.2.4`; registry latest `19.2.5` modified 2026-04-24 | Rendering server/client component tree | Already pinned by scaffold. Do not upgrade during Phase 3 unless a separate dependency-maintenance task is planned. |
| `typescript` | Installed: `5.9.3`; registry latest `6.0.3` modified 2026-04-16 | Strict typing for DTOs and RBAC contracts | Strict mode is enabled; use explicit DTO types to avoid leaking raw Prisma records. |
| `tailwindcss` | Installed/current: `4.2.4`; registry modified 2026-04-24 | Dashboard layout and styling | Already configured; supports dense operational UI without new runtime dependencies. |
| `prisma` / `@prisma/client` | Installed/current: `7.8.0`; registry modified 2026-04-22 | Typed database access | Existing DAL and Prisma schema use Prisma 7 with `prisma.config.ts` and PostgreSQL adapter. |
| `@prisma/adapter-pg` / `pg` | `7.8.0` / `8.20.0`; registry current | PostgreSQL driver adapter | Existing `src/lib/db/prisma.ts` standard. Keep all dashboard DB access behind server-only modules. |
| `server-only` | `0.0.1`; registry current | Build-time protection for server modules | Existing auth, audit, staff, and Prisma modules use it. Dashboard DAL must do the same. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `zod` | Installed/current: `4.3.6`; registry modified 2026-01-25 | Boundary validation | Phase 3 is read-only, so use only if adding typed readiness config or future URL input parsing. No required dashboard dependency change. |
| ESLint | `9.39.4` | Static checks | Required quick validation via `npm run lint`. |
| Prisma CLI | `7.8.0` | Schema validation | Use `npx prisma validate` to prove no accidental downstream models or invalid schema edits. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Server-only DAL | Direct Prisma queries in `src/app/page.tsx` | Next.js docs allow ORM access in Server Components, but the same docs recommend a DAL for new projects; this repo already uses DAL boundaries for auth/staff/security. |
| Tailwind-only markup | Initializing shadcn/ui generation now | Project prefers shadcn patterns, but current repo has no generated shadcn components. Phase 3 can match existing settings/staff Tailwind patterns without adding dependencies. |
| Readiness states | Fake downstream zero counts | Fake counts would satisfy a superficial KPI layout but violate locked decisions D-04 and D-05. |

**Installation:**
```bash
# No new packages for Phase 3.
```

**Version verification:** Ran `npm view` for `next`, `react`, `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `tailwindcss`, `zod`, `server-only`, and `typescript`; ran `npm list --depth=0` for installed versions.

## Architecture Patterns

### Recommended Project Structure

```text
src/
|-- app/
|   `-- page.tsx                  # Server Component dashboard route only
|-- lib/
|   |-- auth/                     # Existing current clinic + capabilities
|   |-- dashboard/
|   |   `-- dashboard-overview.ts # New server-only DTO/query contract
|   |-- db/                       # Existing Prisma singleton
|   `-- staff/                    # Existing staff membership DAL
`-- app/settings/                 # Existing working routes dashboard may link to
```

### Pattern 1: Dashboard DAL as the Only Prisma Consumer

**What:** Create `src/lib/dashboard/dashboard-overview.ts` with `import "server-only"` and a single `getDashboardOverview()` function that resolves access, queries existing models, and returns a minimal DTO.

**When to use:** All Phase 3 dashboard data. Page/components should receive safe DTOs only.

**Example:**
```typescript
// Source: local Next.js data-security guide + existing staff DAL pattern.
import "server-only";

export type DashboardOverview = {
  clinic: { name: string; slug: string; timezone: string };
  actor: { role: Role; capabilities: readonly Capability[] };
  summaries: DashboardSummaryItem[];
  roleQueue: DashboardQueueItem[];
  moduleReadiness: DashboardReadinessItem[];
  links: DashboardLink[];
};

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const access = await getCurrentClinicContext();
  // Query by access.clinicId only; select explicit fields; return DTO.
}
```

### Pattern 2: Capability-Driven Visibility, Not Inline Role Checks

**What:** Use `getCapabilitiesForRole(access.role)` or `hasCapability()` to decide which panels and working links exist in the DTO.

**When to use:** Settings link visibility, Staff Roles link visibility, module readiness visibility by business capability, and role queues.

**Example:**
```typescript
const canReadSettings = hasCapability(access.role, "clinic.settings.read");
const links = [
  canReadSettings ? { label: "Clinic Settings", href: "/settings" } : null,
  hasCapability(access.role, "staff.read")
    ? { label: "Staff Roles", href: "/settings/staff" }
    : null,
].filter(Boolean);
```

### Pattern 3: Readiness Status Instead of Missing-Model Counts

**What:** Represent unavailable downstream modules as typed readiness items, not `0` counts.

**When to use:** Patients, appointments, treatments, billing, AI review, and audit log UI in Phase 3.

**Example:**
```typescript
{
  module: "appointments",
  label: "Appointments",
  state: "not_started",
  description: "Schedule workflows start in Phase 5.",
  href: null
}
```

### Anti-Patterns to Avoid

- **Fake KPIs:** Do not render `0 patients`, `0 appointments`, `0 treatments`, `0 billing records`, or `0 AI reviews` until the corresponding model exists and the count query is real.
- **Disabled teaser links:** Do not show locked cards or disabled buttons for roles without capability. Omit unauthorized sections.
- **Broad UI Prisma imports:** Do not import `@/lib/db/prisma` in broad UI components or the dashboard page if a DAL can own the query.
- **Dashboard shell creep:** Do not add patient, appointment, treatment, billing, AI, audit routes, coming-soon pages, or broad navigation framework.

## Dashboard DTO Recommendation

Use one DTO shaped around what the page can safely render:

```typescript
type DashboardSummaryItem =
  | { kind: "real_count"; label: string; value: number; detail: string }
  | { kind: "real_status"; label: string; value: string; detail: string };

type DashboardQueueItem = {
  id: string;
  label: string;
  priority: "setup" | "clinical" | "front_desk" | "treatment" | "billing";
  status: "ready" | "not_started" | "needs_setup";
  href: string | null;
};

type DashboardReadinessItem = {
  module:
    | "patients"
    | "appointments"
    | "treatments"
    | "billing"
    | "ai"
    | "audit";
  label: string;
  status: "not_started" | "foundation_ready" | "available";
  capability: Capability | null;
  href: string | null;
  detail: string;
};
```

Recommended real Phase 3 summaries:

| Field | Source | Safe? | Notes |
|-------|--------|-------|-------|
| Clinic display/name/slug/timezone | `Clinic`, `ClinicSettings` by current `clinicId` | Yes | Existing settings route exposes similar values. |
| Active staff count | `StaffMembership.count({ clinicId, status: ACTIVE })` | Yes | Real, clinic-scoped, useful for owner/admin readiness. |
| Total staff membership count | `StaffMembership.count({ clinicId })` | Yes | Real, clinic-scoped; omit emails/names unless needed. |
| Settings readiness | `ClinicSettings` existence and known settings groups | Yes | Use status text, not broad config dump. |
| Recent audit capture count | `AuditLog.count({ clinicId })` | Yes, but optional | Use only as infrastructure readiness, not audit log UI. Avoid event details. |

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Auth/clinic context | New session, role switcher, clinic picker | `getCurrentClinicContext()` | Phase 1 locked `ACTIVE` membership-backed clinic context. |
| RBAC | Inline `role === ...` checks across JSX | `capabilities.ts` and `hasCapability()` | Phase 2 locked capability-based RBAC. |
| Data access | Prisma queries in many dashboard components | `src/lib/dashboard/dashboard-overview.ts` | Centralizes tenant filter, DTO minimization, and future tests. |
| Downstream metrics | Placeholder arrays, hardcoded counts, fake appointments | Readiness DTO items | Prevents misleading operational claims and later cleanup. |
| App shell | Sidebar/nav framework and coming-soon route tree | Working links only: `/settings`, `/settings/staff` when permitted | Avoids scope leakage and unauthorized teasers. |

**Key insight:** The hard part of Phase 3 is not drawing cards; it is preserving truthfulness. A dashboard is only trustworthy if every number is traceable to a real clinic-scoped model and every visible action is permitted for the current membership.

## Common Pitfalls

### Pitfall 1: Treating Missing Modules as Zero Counts

**What goes wrong:** Users see `0 patients` or `0 appointments`, implying the module exists and is empty.
**Why it happens:** Dashboards usually want KPI symmetry.
**How to avoid:** Use readiness states until the model exists; only use `kind: "real_count"` for existing models.
**Warning signs:** Hardcoded `0`, arrays named `appointments`, or copy like "No appointments today" in Phase 3.

### Pitfall 2: UI-Only RBAC

**What goes wrong:** A role cannot see a link but can still load data or call actions through another path.
**Why it happens:** Visibility logic is placed in JSX instead of the DAL.
**How to avoid:** Dashboard DAL resolves context and capabilities first, then returns only visible sections.
**Warning signs:** Role strings in `src/app/page.tsx`, or dashboard DTO includes unauthorized sections with `disabled: true`.

### Pitfall 3: Over-Fetching Staff and Audit Data

**What goes wrong:** The dashboard leaks names, emails, audit summaries, or unnecessary operational details.
**Why it happens:** A developer reuses list DTOs meant for owner settings pages.
**How to avoid:** Query counts and minimal status fields only unless a visible role-specific item requires more.
**Warning signs:** Dashboard props contain raw `User`, `StaffMembership`, or `AuditLog` records.

### Pitfall 4: Component-Level Data Access Drift

**What goes wrong:** Prisma imports spread into page and component code, making future tenant audits harder.
**Why it happens:** Server Components make ORM access technically possible.
**How to avoid:** Follow the local Next.js data-security guide's DAL recommendation for new projects.
**Warning signs:** `from "@/lib/db/prisma"` appears in `src/app/page.tsx` or dashboard UI components.

### Pitfall 5: Dashboard Layout Becomes a Marketing Page

**What goes wrong:** The first screen is visually polished but operationally sparse.
**Why it happens:** Empty downstream modules tempt oversized hero/analytics patterns.
**How to avoid:** Use compact header context, real summary row, role queue, and readiness panels.
**Warning signs:** Huge hero blocks, charts with no data, decorative gradients as the main content, or nested cards inside cards.

## Code Examples

### Server-Only Dashboard Query Contract

```typescript
// Source: node_modules/next/dist/docs/01-app/02-guides/data-security.md
// Pattern adapted to this repo's existing DAL style.
import "server-only";

import { MembershipStatus } from "@prisma/client";

import { getCurrentClinicContext } from "@/lib/auth/current-clinic";
import { getCapabilitiesForRole } from "@/lib/auth/capabilities";
import { prisma } from "@/lib/db/prisma";

export async function getDashboardOverview() {
  const access = await getCurrentClinicContext();
  const capabilities = getCapabilitiesForRole(access.role);

  const [clinic, activeStaffCount, totalStaffCount] = await Promise.all([
    prisma.clinic.findUnique({
      where: { id: access.clinicId },
      select: {
        name: true,
        slug: true,
        timezone: true,
        settings: { select: { displayName: true, timezone: true } },
      },
    }),
    prisma.staffMembership.count({
      where: { clinicId: access.clinicId, status: MembershipStatus.ACTIVE },
    }),
    prisma.staffMembership.count({ where: { clinicId: access.clinicId } }),
  ]);

  if (!clinic) throw new Error("Unable to access the current clinic workspace.");

  return {
    clinic: {
      name: clinic.settings?.displayName ?? clinic.name,
      slug: clinic.slug,
      timezone: clinic.settings?.timezone ?? clinic.timezone,
    },
    actor: { role: access.role, capabilities },
    summaries: [
      { kind: "real_count", label: "Active staff", value: activeStaffCount },
      { kind: "real_count", label: "Memberships", value: totalStaffCount },
    ],
  };
}
```

### Page-Level Composition

```tsx
// Source: node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md
import { getDashboardOverview } from "@/lib/dashboard/dashboard-overview";

export default async function Home() {
  const dashboard = await getDashboardOverview();

  return (
    <main>
      <h1>{dashboard.clinic.name}</h1>
      {/* Render only DTO fields. Do not query Prisma here. */}
    </main>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Fetch everything in page components | Use a server-only DAL with authz and DTO minimization | Current Next.js 16 local data-security docs | Easier tenant/security audit and lower accidental data exposure. |
| Layout-level auth as primary gate | Authz close to data source and page/leaf checks as needed | Current Next.js authentication docs | Prevents stale layout checks and multiple-entry-point gaps. |
| Client-side dashboard data fetching | Server Component loads request-time data | Current App Router docs | Keeps credentials and Prisma off the client. |
| Symmetric placeholder dashboards | Real data plus honest readiness states | Locked Phase 3 decisions | Prevents fake operational truth before downstream modules exist. |

**Deprecated/outdated:**
- Starter `src/app/page.tsx` content: replace completely; external Next/Vercel links are not product UI.
- Dashboard-first fake analytics: explicitly rejected by Phase 3 context and project research.
- Broad component-level database access: acceptable for prototypes in the docs, not for this new privacy-first project.

## Open Questions

1. **Should the dashboard show audit infrastructure readiness?**
   - What we know: `AuditLog` exists and staff/settings actions already write minimal events.
   - What's unclear: Phase 9 owns the audit log UI, so Phase 3 should avoid audit detail views.
   - Recommendation: If included, show only a non-clickable "Audit capture active" status or a real count labeled as infrastructure, visible only to roles with `audit.read`.

2. **Should non-owner roles see settings readiness?**
   - What we know: `clinic.settings.read` currently belongs only to `CLINIC_OWNER`.
   - What's unclear: Dentists/receptionists may benefit from operating-hours awareness later.
   - Recommendation: Do not broaden capabilities in Phase 3. Owners get settings links; other roles get role-specific readiness for their future modules.

3. **Should DASH-03 be amended because downstream models do not exist?**
   - What we know: Requirement wording mentions patient/treatment/billing/pending-review counts, but locked Phase 3 decisions prohibit fake counts when models do not exist.
   - What's unclear: Whether a later requirement document should clarify "when models exist."
   - Recommendation: Plan Phase 3 to satisfy DASH-03 through explicit readiness statuses now and add real counts in later module phases when schemas ship.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|-------------|-----------|---------|----------|
| Node.js | Next.js, npm scripts | YES | `v22.20.0` | None needed |
| npm | Package scripts/version checks | YES | `11.13.0` | None needed |
| Next.js CLI | Build/dev validation | YES | `16.2.4` | None needed |
| TypeScript CLI | Type checking | YES | `5.9.3` installed | `npx tsc --noEmit` |
| ESLint | Quick validation | YES | `9.39.4` | None needed |
| Prisma CLI | Schema validation | YES | `7.8.0` | None needed |
| PostgreSQL service | Runtime dashboard data queries | PARTIAL | localhost:5432 reachable; `psql`/`pg_isready` not in PATH | Use Prisma against default `DATABASE_URL` fallback |
| Docker | Optional local database management | YES | `29.4.0` | Direct local PostgreSQL port is already reachable |
| Vitest | Automated unit tests | NO | Not installed | Use lint/type/Prisma/static grep/manual checks |
| Playwright | Browser E2E | NO | Not installed | Manual browser smoke checks |

**Missing dependencies with no fallback:**
- None for planning. Full automated browser/unit coverage is not available until test frameworks are added.

**Missing dependencies with fallback:**
- `psql` / `pg_isready`: not in PATH; use Prisma CLI and localhost port check for local DB confidence.
- Vitest/Playwright: use static and manual validation in Phase 3.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | ESLint `9.39.4` + TypeScript `5.9.3` + Prisma `7.8.0` + static grep + manual browser checks |
| Config file | `eslint.config.mjs`, `tsconfig.json`, `prisma/schema.prisma` |
| Quick run command | `npm run lint` |
| Full suite command | `npm run lint && npx tsc --noEmit && npx prisma validate` |

### Phase Requirements -> Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|--------------|
| DASH-01 | Root route renders a clinic-scoped dashboard instead of starter content | lint/type/manual | `npm run lint && npx tsc --noEmit` | `src/app/page.tsx` exists |
| DASH-02 | Dashboard role queues differ by role and use capability-driven visibility | static/manual | `rg "CLINIC_OWNER|DENTIST|RECEPTIONIST|DENTAL_ASSISTANT|BILLING_ADMIN" src/lib/dashboard src/app/page.tsx` | `src/lib/dashboard` missing: Wave 0 |
| DASH-03 | No fake downstream counts; real summaries query only existing clinic-scoped models | static/type | `rg "0 patients|0 appointments|0 treatments|0 billing|No appointments|Patient CRM" src/app src/lib/dashboard` plus `npx tsc --noEmit` | `src/lib/dashboard` missing: Wave 0 |
| DASH-03 | No broad UI Prisma queries | static | `rg "from \"@/lib/db/prisma\"|from '@/lib/db/prisma'" src/app src/components` | Current existing exception: `src/app/settings/actions.ts`; dashboard must not add another |
| DASH-02 | Links only point to working permitted routes | static/manual | `rg "href=" src/app/page.tsx` | `src/app/page.tsx` exists |

### Sampling Rate

- **Per task commit:** `npm run lint`
- **Per wave merge:** `npm run lint && npx tsc --noEmit && npx prisma validate`
- **Phase gate:** Full suite green plus manual dashboard checks for owner, dentist, receptionist, dental assistant, and billing admin demo identities where practical.

### Wave 0 Gaps

- [ ] `src/lib/dashboard/dashboard-overview.ts` - server-only DTO and query contract for DASH-01 through DASH-03.
- [ ] Optional `src/lib/dashboard/dashboard-overview.static-checks.md` or plan-level grep checklist - documents forbidden fake metric strings and route links.
- [ ] No Vitest/Playwright install in Phase 3 unless the planner explicitly creates a test-infrastructure task; current project precedent uses lint/type/Prisma/manual checks.

## Sources

### Primary (HIGH confidence)

- `.planning/phases/03-operational-dashboard/03-CONTEXT.md` - locked Phase 3 decisions, scope boundaries, and deferred ideas.
- `.planning/ROADMAP.md` - Phase 3 goal, success criteria, and plan breakdown.
- `.planning/REQUIREMENTS.md` - DASH-01 through DASH-03.
- `docs/PRD.md`, `docs/MVP_SCOPE.md`, `docs/DATA_MODEL.md`, `docs/SECURITY.md`, `docs/AI_POLICY.md` - product, data, security, and AI constraints.
- `AGENTS.md` and `CLAUDE.md` - repository workflow, build order, stack, and privacy rules.
- `node_modules/next/dist/docs/01-app/01-getting-started/06-fetching-data.md` - Server Component data fetching and parallel fetching guidance.
- `node_modules/next/dist/docs/01-app/02-guides/data-security.md` - DAL, `server-only`, authz, DTO minimization, and Server Action return guidance.
- `node_modules/next/dist/docs/01-app/02-guides/authentication.md` - DAL auth, page checks, action checks, and layout auth caveats.
- `src/lib/auth/current-clinic.ts`, `src/lib/auth/capabilities.ts`, `src/lib/auth/require-capability.ts` - current clinic/RBAC implementation.
- `src/lib/staff/staff-memberships.ts`, `src/app/settings/staff/page.tsx`, `src/app/settings/staff/actions.ts` - existing DAL and page/action patterns.
- `prisma/schema.prisma`, `prisma/seed.ts` - current real models and synthetic seed data.

### Secondary (MEDIUM confidence)

- npm registry via `npm view` - current package versions and modified timestamps as of 2026-04-25.
- `.planning/research/PITFALLS.md`, `.planning/research/ARCHITECTURE.md`, `.planning/research/FEATURES.md`, `.planning/research/STACK.md` - prior project research aligned to repo docs.

### Tertiary (LOW confidence)

- None used.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - verified from `package.json`, `npm list`, npm registry, and local Next.js docs.
- Architecture: HIGH - existing Phase 1/2 code already implements the server-only DAL and capability patterns Phase 3 should extend.
- Pitfalls: HIGH - derived from locked user decisions, product/security docs, local Next.js guidance, and repository code audit.
- Environment: MEDIUM - CLI versions and localhost port were verified; database credentials/data state were not inspected to avoid secret exposure.

**Research date:** 2026-04-25
**Valid until:** 2026-05-25 for repo-specific architecture; re-check npm package versions and local Next.js docs before dependency or framework changes.
