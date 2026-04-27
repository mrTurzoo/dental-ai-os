# Phase 9: Audit Log Experience - Research

## RESEARCH COMPLETE

**Phase:** 09 - Audit Log Experience
**Date:** 2026-04-27
**Question:** What do I need to know to plan this phase well?

## Executive Summary

Phase 9 is primarily a read-surface and verification phase. The core foundations already exist: `AuditLog` is clinic-owned, `writeAuditLog` validates actor membership against `clinicId`, metadata is whitelisted, `audit.read` exists in the static capability set, and the required sensitive modules already emit action-time audit events.

The plan should preserve the existing write contract, add a server-only read DAL gated by `requireCapability("audit.read")`, build a compact GET-filtered `/audit` Server Component page, update the dashboard to link to it for clinic owners, and finish with a deterministic static verifier. No export, edit, delete, SIEM, retention, analytics, or event reconstruction work belongs in this phase.

## Existing Implementation Findings

### Audit Foundation

- `prisma/schema.prisma` has `model AuditLog` with `clinicId`, `actorMembershipId`, `entityType`, `entityId`, `action`, `summary`, `metadataJson`, `occurredAt`, `ipHash`, and `userAgent`.
- Useful indexes already exist: `clinicId`, `clinicId + occurredAt`, `clinicId + actorMembershipId`, `clinicId + entityType`, and `clinicId + action`.
- `src/lib/audit/audit-log.ts` imports `server-only`, validates input through Zod, checks `actorMembershipId` belongs to the submitted `clinicId`, and sanitizes metadata to token-like whitelisted keys.
- Safe metadata keys currently cover `changedFields`, role/status transitions, `artifactType`, safe linked IDs, and correlation identifiers.

### Required Audit Call Sites

- Patient actions emit `created`, `updated`, and `archived` events for `entityType: "patient"`.
- Appointment actions emit `appointment.created`, `appointment.updated`, `appointment.rescheduled`, `appointment.cancelled`, and `appointment.status_changed`.
- Treatment actions emit `treatment.created`, `treatment.updated`, `treatment.status_changed`, `treatment.completed`, and `treatment.cancelled`.
- Billing actions emit `billing.created`, `billing.updated`, `billing.issued`, `billing.payment_updated`, `billing.paid`, and `billing.voided`.
- AI actions emit `ai.generated`, `ai.approved`, `ai.rejected`, and `ai.discarded`.
- Staff and clinic settings audit events exist and can be optionally exposed behind a system/admin filter.

### Read And UI Patterns

- `src/lib/billing/billing.ts` and `src/lib/ai/ai-artifacts.ts` are strong analogs for server-only list DALs: validate GET query input, require capability, filter by `clinicId`, return DTOs, and bound result sizes.
- `src/app/billing/page.tsx` and `src/app/ai/page.tsx` are strong analogs for dense dashboard list pages with server-rendered filters, desktop table, mobile cards, and access-denied fallback.
- `src/lib/dashboard/dashboard-overview.ts` already has audit readiness and audit capture counts, but `DashboardQuickAction["href"]` does not yet include `/audit`.

## Recommended Plan Shape

### Plan 09-01: Audit contracts and coverage backstop

Create or finalize shared read/filter constants for required audit entity types, optional system entity types, safe metadata display allowlist, action labels, and query validation. Inventory required module call sites and patch only genuine gaps. Preserve existing action tokens to avoid history churn.

### Plan 09-02: Audit read DAL and UI

Create a server-only read DAL under `src/lib/audit/audit-logs.ts` that enforces `requireCapability("audit.read")`, filters by current `clinicId`, limits results to 100, shapes DTOs, builds actor/action filters from current clinic data only, and exposes only safe metadata. Add `/audit` as a compact read-only Server Component page. Add dashboard quick action/readiness updates for owners.

### Plan 09-03: Static verification and validation evidence

Create `scripts/verify-audit-static.mjs` using Node built-ins and the existing static verifier style. It should prove audit coverage, owner-only RBAC, clinic-scoped query filters, safe metadata display, read-only UI, dashboard integration, and absence of export/edit/delete behaviors. Update `09-VALIDATION.md` with automated evidence and manual UAT instructions during execution.

## Architectural Responsibility Map

| Capability | Responsible Tier | Notes |
|------------|------------------|-------|
| Audit event writes | Server Actions plus `src/lib/audit/audit-log.ts` | Actions call the writer after successful domain mutations; writer validates actor membership and sanitizes metadata. |
| Audit read authorization | Server-only DAL | `src/lib/audit/audit-logs.ts` must call `requireCapability("audit.read")`; the UI is not a security boundary. |
| Tenant isolation | Server-only DAL and Prisma queries | Every audit query must include `clinicId: access.clinicId`; filter option queries must also be clinic-scoped. |
| Query validation | Validation module | `src/lib/validations/audit.ts` should normalize GET params and bound ID/date/action inputs. |
| Metadata redaction | Writer sanitizer plus read DTO shaping | The writer stores only whitelisted keys; the read DAL displays only explicit safe tokens and never raw JSON. |
| Audit viewer UI | App Router Server Component | `/audit/page.tsx` should use server-rendered filters and read-only results; no Client Component required. |
| Dashboard integration | Dashboard overview DAL | Owner quick action and readiness should appear only when `audit.read` is available. |
| Verification | Static verifier script | Deterministic Node verifier checks contracts until Vitest/Playwright are introduced. |

## Validation Architecture

Phase 9 should validate with the existing project pattern:

- `npx prisma validate`
- `npm run lint`
- `npx tsc --noEmit --pretty false`
- `node scripts/verify-audit-static.mjs`

Static verifier responsibilities:

- Confirm `AuditLog` schema has tenant, actor, entity, action, summary, metadata, timestamp, and query indexes.
- Confirm `audit.read` exists and remains owner-only through `CLINIC_OWNER: capabilities` without appearing in non-owner role arrays.
- Confirm required action files call `writeAuditLog` with required entity types/actions.
- Confirm audit writer keeps `server-only`, membership validation, and metadata sanitizer allowlist.
- Confirm audit read DAL calls `requireCapability("audit.read")`, filters by `clinicId`, uses bounded `take: 100`, and shapes DTOs.
- Confirm `/audit` page contains filters for actor, module/entity, action, entity ID, and date range.
- Confirm safe metadata display uses explicit keys and does not dump arbitrary JSON.
- Confirm no audit export, edit, delete, mutation route, SIEM, webhook, retention, analytics, or event reconstruction scope appears.

## Common Pitfalls

- Querying audit rows by `id` or filter values without `clinicId`.
- Treating hidden navigation as the security boundary instead of enforcing `audit.read` in the DAL.
- Dumping `metadataJson` directly into the UI as arbitrary JSON.
- Adding a CSV/export feature because audit tables often invite exports; exports are explicitly out of scope.
- Renaming historic action tokens, making prior events harder to interpret.
- Adding a second audit writer or ad hoc sanitizer instead of extending the existing central module.
- Showing patient names, billing amounts, prompts, outputs, notes, or raw snapshots in audit details.

## Open Questions (RESOLVED)

1. Should non-owner roles see audit logs?
   RESOLVED: No. Phase 9 keeps `audit.read` effectively clinic-owner only.
2. Should audit events be exported?
   RESOLVED: No. Read-only in-product filtering only.
3. Should older history be paginated?
   RESOLVED: No. Use newest-first bounded results, preferably 100 rows, without a hidden date cutoff.
4. Should system events appear by default?
   RESOLVED: No. Default filter scope focuses on required sensitive modules; staff/settings can be optional system/admin scope.

## Output Guidance

Plans should use the existing App Router and DAL patterns, remain documentation-driven, cite the Phase 9 decisions by ID, and include a `<threat_model>` block for every plan. No new dependencies are required.
