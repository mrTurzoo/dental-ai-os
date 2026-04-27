---
phase: 09
slug: audit-log-experience
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-04-27
---

# Phase 09 - Validation Strategy

> Per-phase validation contract for audit visibility, tenant isolation, redaction, and read-only behavior.

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Prisma validate, ESLint, TypeScript, deterministic Node static verifier |
| **Config file** | `package.json`, `tsconfig.json`, `eslint.config.mjs`, `prisma.config.ts` |
| **Quick run command** | `node scripts/verify-audit-static.mjs` |
| **Full suite command** | `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-audit-static.mjs"` |
| **Estimated runtime** | ~30 seconds |

## Sampling Rate

- **After every task commit:** Run the task-specific verifier listed in the plan.
- **After every plan wave:** Run `npx prisma validate`, `npm run lint`, and `npx tsc --noEmit --pretty false`; add `node scripts/verify-audit-static.mjs` after Plan 09-03 creates it.
- **Before `$gsd-verify-work`:** Full suite must be green.
- **Max feedback latency:** 60 seconds.

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 09-01-01 | 01 | 1 | AUD-01, AUD-02 | T-09-01 / T-09-02 | Shared audit contracts preserve required modules, system scope, safe metadata keys, and redacted display labels. | lint/type/static | `npm run lint && npx tsc --noEmit --pretty false` | present | passed |
| 09-01-02 | 01 | 1 | AUD-01, AUD-02 | T-09-02 / T-09-03 | Required action-time audit call sites are inventoried and any true gaps are backstopped without reconstructing history. | static | `rg -n "writeAuditLog|entityType: \"patient\"|entityType: \"appointment\"|entityType: \"treatment\"|entityType: \"billingRecord\"|entityType: \"aiArtifact\"" src/app` | present | passed |
| 09-02-01 | 02 | 2 | AUD-02, AUD-03, AUD-04 | T-09-01 / T-09-04 / T-09-05 | Audit read DAL enforces `audit.read`, filters by `clinicId`, bounds results, and returns DTOs with safe metadata only. | lint/type/static | `npm run lint && npx tsc --noEmit --pretty false` | present | passed |
| 09-02-02 | 02 | 2 | AUD-03, AUD-04 | T-09-01 / T-09-06 | `/audit` provides read-only filters by actor, module/entity, action, entity ID, and date range. | lint/type/static | `npm run lint && npx tsc --noEmit --pretty false` | present | passed |
| 09-02-03 | 02 | 2 | AUD-03 | T-09-01 | Dashboard links and readiness show the audit viewer only for roles with `audit.read`. | lint/type/static | `npm run lint && npx tsc --noEmit --pretty false` | present | passed |
| 09-03-01 | 03 | 3 | AUD-01, AUD-02, AUD-03, AUD-04 | T-09-01 through T-09-07 | Static verifier proves audit coverage, RBAC, clinic scoping, redaction, read-only UI, and forbidden scope. | static | `node scripts/verify-audit-static.mjs` | present | passed |
| 09-03-02 | 03 | 3 | AUD-01, AUD-02, AUD-03, AUD-04 | T-09-01 through T-09-07 | Validation evidence records automated gates, manual UAT, and deferred test coverage. | documentation/static | `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-audit-static.mjs"` | present | passed |

## Threat References

| Threat Ref | Threat | Severity | Required Verification |
|------------|--------|----------|-----------------------|
| T-09-01 | Non-owner or cross-clinic access to audit history | HIGH | DAL calls `requireCapability("audit.read")`; all queries filter by `clinicId`; dashboard route appears only for `audit.read`. |
| T-09-02 | Missing required audit coverage for sensitive modules | HIGH | Static verifier checks patient, appointment, treatment, billing, and AI action call sites. |
| T-09-03 | Historic event meaning changes through action token renames | MEDIUM | Plans preserve existing action tokens and add only missing action-time emissions if necessary. |
| T-09-04 | Sensitive data exposure through audit metadata | HIGH | Writer sanitizer and read DTO allowlist prevent raw JSON, snapshots, names, notes, billing amounts, prompts, or outputs. |
| T-09-05 | Unbounded audit query creates data exposure or performance risk | MEDIUM | List query uses newest-first ordering and `take: 100`. |
| T-09-06 | Read-only audit viewer accidentally gains mutation/export behavior | HIGH | Page has no forms/actions for edits, deletes, exports, webhooks, retention, or SIEM forwarding. |
| T-09-07 | UI hiding is mistaken for authorization | HIGH | Verifier checks server-only DAL guard; UI access denied fallback is secondary only. |

## Wave 0 Requirements

- [x] `scripts/verify-audit-static.mjs` - static verifier created in Plan 09-03.
- [x] No new test framework installation; Vitest and Playwright remain deferred by project direction.
- [x] Existing infrastructure covers `prisma validate`, lint, and TypeScript checks.

## Automated Evidence

**Passed:** 2026-04-27T15:24:16Z

Command:

`cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false && node scripts/verify-audit-static.mjs"`

Result:

- Prisma schema validation passed.
- ESLint passed.
- TypeScript `--noEmit --pretty false` passed.
- `node scripts/verify-audit-static.mjs` passed and printed `Phase 9 audit static verification passed.`

Runtime DB-backed audit smoke remains manual because this phase intentionally uses the static gate plus Prisma validation, lint, and TypeScript while project test tooling remains deferred.

## Static Contract Evidence

- `AuditLog` schema and indexes: verifier checks `model AuditLog`, required tenant, actor, entity, action, summary, metadata, timestamp fields, and clinic-scoped indexes for occurred time, actor, entity type, and action.
- Owner-only `audit.read`: verifier checks the capability exists, `CLINIC_OWNER` receives the full capability set, and dentist, receptionist, dental assistant, and billing admin role arrays do not include `audit.read`.
- Required action call coverage: verifier checks patient, appointment, treatment, billing, and AI action files call `writeAuditLog` with required entity types and shipped action tokens.
- Clinic-scoped read DAL: verifier checks `listAuditLogs`, `requireCapability("audit.read")`, `clinicId: access.clinicId`, actor/action filter options, and safe metadata DTO shaping.
- Bounded newest-first filtering: verifier checks `take: 100` and `occurredAt: "desc"`.
- Safe metadata DTOs: verifier checks use of `safeAuditMetadataKeys` and rejects raw metadata JSON dumps or sensitive audit display markers.
- `/audit` read-only filters: verifier checks server-rendered `searchParams`, actor, module scope, module/entity, action, entity ID, from date, to date, and safe metadata detail UI.
- Dashboard integration: verifier checks `"/audit"`, `capability: "audit.read"`, and audit readiness `available`.
- Forbidden export/edit/delete scope: verifier fails on audit log update/delete, `exportAudit`, `Export`, `CSV`, `PDF`, `SIEM`, `webhook`, `retention`, `analytics`, `chart`, and reconstruction markers in the audit read surface.

## Static Contract Checks

`scripts/verify-audit-static.mjs` must prove:

- `AuditLog` schema includes explicit `clinicId`, actor membership, entity type, entity ID, action, redacted summary, metadata JSON, timestamp, and useful clinic-scoped indexes.
- `audit.read` remains owner-only by effective static capability mapping.
- Required patient, appointment, treatment, billing, and AI action files call `writeAuditLog` with required entity types and action tokens.
- `src/lib/audit/audit-log.ts` remains server-only and sanitizes metadata through an explicit allowlist.
- `src/lib/audit/audit-logs.ts` calls `requireCapability("audit.read")`, filters by `clinicId`, returns DTOs, and limits results to 100.
- `/audit` includes actor, module/entity, action, entity ID, and date range GET filters.
- Safe metadata display references only allowed token keys and never dumps arbitrary JSON.
- Dashboard readiness and quick actions expose `/audit` only through `audit.read`.
- Forbidden export, edit, delete, webhook, SIEM, retention, analytics, event reconstruction, and raw sensitive audit display scope remains absent.

## Manual Audit UAT Instructions

1. Clinic owner can open `/audit`, see newest-first clinic-scoped rows, and filter by actor, module/entity, action, entity ID, and date range.
2. Clinic owner can switch between required sensitive modules and optional system/admin module scope without losing clinic isolation.
3. Dentist, receptionist, dental assistant, and billing admin do not see `/audit` dashboard quick actions and cannot load audit rows through the page.
4. Audit rows show time, module/entity, action, redacted summary, actor label, entity ID/reference, and safe metadata tokens only.
5. Safe details never show raw form payloads, before/after snapshots, patient names, appointment reasons, treatment notes, billing values, AI prompts, AI outputs, provider payloads, or arbitrary JSON.
6. The audit surface offers no edit, delete, export, retention, webhook, SIEM, or analytics controls.

## Deferred Test Coverage

Vitest and Playwright remain deferred by project direction. When test tooling is authorized, add coverage for:

- Audit filter parsing, including actor, module scope, entity type, action, entity ID, and date range behavior.
- DAL clinic isolation, owner-only access, bounded newest-first results, and safe metadata DTO shaping.
- Browser-level role visibility for `/audit`, dashboard quick actions, and non-owner denial.
- Row redaction for summaries and safe details, including negative checks for raw metadata display.
- End-to-end event generation by patient, appointment, treatment, billing, and AI actions.
- Negative checks for forbidden export/edit/delete controls and deferred SIEM, webhook, retention, analytics, and reconstruction scope.

## Validation Sign-Off

- [x] All planned tasks have automated verify commands.
- [x] Sampling continuity: no 3 consecutive tasks without automated verify.
- [x] Wave 0 static verifier requirement is captured.
- [x] No watch-mode flags.
- [x] Feedback latency target is under 60s.
- [x] `nyquist_compliant: true` set in frontmatter.

**Approval:** passed 2026-04-27T15:24:16Z
