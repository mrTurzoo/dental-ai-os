---
phase: 02
slug: staff-roles-and-rbac
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-04-25
---

# Phase 02 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | lint + TypeScript + Prisma validation + manual RBAC checks |
| **Config file** | `eslint.config.mjs`, `tsconfig.json`, `prisma/schema.prisma` |
| **Quick run command** | `npm run lint` |
| **Full suite command** | `npm run lint && npx tsc --noEmit && npx prisma validate` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run lint`
- **After every plan wave:** Run `npm run lint && npx tsc --noEmit && npx prisma validate`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | STAF-01 | schema/static | `npx prisma validate` | `prisma/schema.prisma` | pending |
| 02-01-02 | 01 | 1 | STAF-01, STAF-02 | lint/type | `npm run lint && npx tsc --noEmit` | `src/lib/validations/staff-membership.ts` | pending |
| 02-01-03 | 01 | 1 | STAF-01 | seed/manual | `npm run lint` | `prisma/seed.ts` | pending |
| 02-02-01 | 02 | 1 | STAF-04, STAF-05 | lint/grep | `npm run lint` | `src/lib/auth/capabilities.ts` | pending |
| 02-02-02 | 02 | 1 | STAF-03, STAF-04 | lint/type | `npm run lint && npx tsc --noEmit` | `src/lib/auth/require-capability.ts` | pending |
| 02-03-01 | 03 | 2 | STAF-01, STAF-02 | lint/type | `npm run lint && npx tsc --noEmit` | `src/lib/staff/staff-memberships.ts` | pending |
| 02-03-02 | 03 | 2 | STAF-01, STAF-02 | lint/type | `npm run lint && npx tsc --noEmit` | `src/app/settings/staff/actions.ts` | pending |
| 02-03-03 | 03 | 2 | STAF-01, STAF-02 | lint/type | `npm run lint && npx tsc --noEmit` | `src/app/settings/staff/page.tsx` | pending |
| 02-03-04 | 03 | 2 | STAF-01, STAF-02 | lint/type | `npm run lint` | `src/lib/audit/audit-log.ts` | pending |
| 02-04-01 | 04 | 3 | STAF-03, STAF-04, STAF-05 | manual/grep | `npm run lint && npx tsc --noEmit` | `src/lib/auth/capabilities.ts` | pending |
| 02-04-02 | 04 | 3 | STAF-03, STAF-04 | manual | `npm run lint && npx tsc --noEmit` | `src/app/settings/staff/page.tsx` | pending |
| 02-04-03 | 04 | 3 | STAF-03, STAF-04, STAF-05 | prisma/manual | `npm run lint && npx tsc --noEmit && npx prisma validate` | `src/lib/staff/staff-memberships.ts` | pending |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements

- [x] Existing infrastructure covers lint, TypeScript, and Prisma validation
- [x] No additional test framework install is required for Phase 2 planning

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Owner can open `/settings/staff` and see only name, email, role, status, and job title | STAF-01, STAF-02 | UI surface not yet covered by a browser test runner | Seed demo data, load the route as the demo owner, confirm list columns and management forms only show the approved fields |
| Non-owner membership cannot open the staff page | STAF-03, STAF-04 | Requires changing effective demo identity or membership state | Temporarily point `DEMO_USER_EMAIL` to a seeded non-owner user, load `/settings/staff`, and confirm safe denial |
| Inactive membership cannot read or mutate staff data | STAF-03 | Requires seeded inactive user flow | Point `DEMO_USER_EMAIL` to an inactive seeded user, attempt page load and action POST, confirm denial in both paths |
| Billing and AI review permissions are narrower than general patient access | STAF-05 | Capability map semantics are business-rules driven | Inspect `src/lib/auth/capabilities.ts` and confirm `billing.read`, `billing.write`, and `ai.review` are granted to fewer roles than `patients.read` |
| No destructive delete exists for staff memberships | STAF-01, STAF-03 | Negative assertion best checked by direct code inspection | Search staff DAL and actions for `delete`, `deleteMany`, and `remove`; confirm lifecycle uses deactivate/reactivate only |

---

## Validation Sign-Off

- [x] All tasks have automated verify steps or manual verification coverage
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all current validation dependencies
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
