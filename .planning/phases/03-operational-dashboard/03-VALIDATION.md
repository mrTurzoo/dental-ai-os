---
phase: 03
slug: operational-dashboard
status: draft
nyquist_compliant: true
wave_0_complete: true
created: 2026-04-25
---

# Phase 03 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | ESLint 9 + TypeScript 5 + Prisma 7 + static grep + manual browser checks |
| **Config file** | `eslint.config.mjs`, `tsconfig.json`, `prisma/schema.prisma` |
| **Quick run command** | `npm run lint` |
| **Full suite command** | `npm run lint && npx tsc --noEmit && npx prisma validate` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run lint`
- **After every plan wave:** Run `npm run lint && npx tsc --noEmit && npx prisma validate`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | DASH-01, DASH-03 | static/type | `rg -n "server-only|getDashboardOverview|DashboardOverview|clinicId|MembershipStatus.ACTIVE" src/lib/dashboard` | No | pending |
| 03-01-02 | 01 | 1 | DASH-02 | static/type | `rg -n "CLINIC_OWNER|DENTIST|RECEPTIONIST|DENTAL_ASSISTANT|BILLING_ADMIN|hasCapability|getCapabilitiesForRole" src/lib/dashboard` | No | pending |
| 03-01-03 | 01 | 1 | DASH-03 | static | `rg -n "0 patients|0 appointments|0 treatments|0 billing|No appointments|Patient CRM|href=.*/patients|href=.*/appointments|href=.*/treatments|href=.*/billing" src/lib/dashboard src/app/page.tsx` | No | pending |
| 03-02-01 | 02 | 2 | DASH-01 | lint/type | `npm run lint && npx tsc --noEmit` | Yes | pending |
| 03-02-02 | 02 | 2 | DASH-02 | static | `rg -n "overview.roleQueue|overview.moduleReadiness|overview.quickActions|/settings|/settings/staff" src/app/page.tsx` | Yes | pending |
| 03-02-03 | 02 | 2 | DASH-03 | static | `rg -n "next.svg|Deploy Now|Templates|Learning|href=.*/patients|href=.*/appointments|href=.*/treatments|href=.*/billing|href=.*/ai|href=.*/audit" src/app/page.tsx` | Yes | pending |
| 03-03-01 | 03 | 3 | DASH-01, DASH-02, DASH-03 | full suite | `npm run lint && npx tsc --noEmit && npx prisma validate` | Yes | pending |
| 03-03-02 | 03 | 3 | DASH-03 | static | `rg -n "from \"@/lib/db/prisma\"|from '@/lib/db/prisma'" src/app src/components` | Yes | pending |
| 03-03-03 | 03 | 3 | DASH-02 | manual | Manual role smoke checks with `DEMO_USER_EMAIL` for each seeded active role | Yes | pending |

---

## Wave 0 Requirements

Existing infrastructure covers the phase requirements. No Vitest or Playwright setup is required in Phase 3 because the repository has not introduced those tools yet.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Every active MVP role sees a role-specific dashboard snapshot | DASH-02 | No browser test runner is installed | Run the app, switch `DEMO_USER_EMAIL` to active seeded users for `CLINIC_OWNER`, `DENTIST`, `RECEPTIONIST`, `DENTAL_ASSISTANT`, and `BILLING_ADMIN`, load `/`, and confirm the role queue and visible actions differ by role. |
| Unauthorized roles do not see disabled teaser links | DASH-02 | Visual and authorization surface check | For non-owner roles, confirm `/settings` and `/settings/staff` quick actions are absent unless the role has the required capability; confirm unavailable modules appear only as non-clickable readiness text. |
| Downstream modules are not represented by fake counts | DASH-03 | Requires product interpretation of copy | Inspect `/` and confirm it does not say `0 patients`, `0 appointments`, `0 treatments`, `0 billing records`, `0 AI reviews`, or `No appointments today` before those schemas exist. |
| Dashboard remains dense and operational on mobile and desktop | DASH-01, DASH-02 | No Playwright/screenshots available | Inspect `/` at mobile and desktop widths and confirm header context, summary row, role queue, readiness panels, and quick actions fit without overlapping text or oversized empty hero sections. |

---

## Validation Sign-Off

- [x] All tasks have automated verify or documented manual dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all missing references
- [x] No watch-mode flags
- [x] Feedback latency < 60s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-04-25
