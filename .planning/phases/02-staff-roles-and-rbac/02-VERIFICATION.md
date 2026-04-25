---
phase: 02-staff-roles-and-rbac
verified: 2026-04-25T04:55:01Z
status: human_needed
score: 4/4 must-haves verified
human_verification:
  - test: "Owner Staff Roles browser flow"
    expected: "Seeded owner can load /settings/staff, see current clinic staff, create a staff membership, update a role, and deactivate/reactivate without seeing delete or invite controls."
    why_human: "No browser test runner is configured, and the full Server Action flow requires a running Next.js app plus database."
  - test: "Non-owner and inactive denial smoke test"
    expected: "With DEMO_USER_EMAIL set to active non-owner and inactive seeded users, /settings/staff and staff mutation posts fail closed with safe generic denial."
    why_human: "Requires switching runtime identity and exercising route/action requests against the app."
  - test: "Staff Roles UI quality"
    expected: "The page remains a narrow, owner-only healthcare SaaS settings surface with the approved fields and usable responsive controls."
    why_human: "Visual layout, interaction feel, and responsive rendering require human/browser inspection."
---

# Phase 2: Staff Roles and RBAC Verification Report

**Phase Goal:** Introduce clinic memberships, role assignment, and shared capability-based authorization across routes and actions.
**Verified:** 2026-04-25T04:55:01Z
**Status:** human_needed
**Re-verification:** No - initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Clinic owners can create or invite staff memberships and assign MVP roles. | VERIFIED | Direct create flow exists in `createStaffMembershipAction` and DAL create/update functions; page renders create and role forms at `src/app/settings/staff/page.tsx:93` and `src/app/settings/staff/page.tsx:184`. Validation covers all MVP roles at `src/lib/validations/staff-membership.ts:6`. |
| 2 | Missing, inactive, or unauthorized memberships are denied consistently across pages and server actions. | VERIFIED | Current clinic resolution requires `MembershipStatus.ACTIVE` at `src/lib/auth/current-clinic.ts:42`; staff page calls `requireOwner()` at `src/app/settings/staff/page.tsx:53`; each mutation action calls `requireOwner()` at `src/app/settings/staff/actions.ts:36`, `:64`, and `:92`; DAL also requires `staff.read`/`staff.write`. |
| 3 | Shared capability checks exist so downstream modules do not duplicate ad hoc role logic. | VERIFIED | Capability map and `hasCapability` are centralized in `src/lib/auth/capabilities.ts:28` and `:73`; reusable guards are in `src/lib/auth/require-capability.ts:16`, `:25`, and `:34`; staff DAL uses `requireCapability()` instead of inline role checks. |
| 4 | Billing and AI review permissions are demonstrably narrower than general patient access. | VERIFIED | Static spot-check found `patients.read=5`, `billing.read=1`, `ai.review=2`; role map grants `billing.read` only to billing admin plus owner via all-capabilities and `ai.review` only to dentist plus owner. |

**Score:** 4/4 truths verified by static and behavioral spot-checks. Browser UAT remains pending.

### Required Artifacts

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `prisma/schema.prisma` | Canonical staff role and membership model | VERIFIED | `Role`, `MembershipStatus`, `StaffMembership`, `@@unique([clinicId, userId])`, and membership indexes present at lines 9, 17, 78, 92, 94, 95. |
| `prisma/seed.ts` | Synthetic role coverage and inactive membership | VERIFIED | Seed covers owner, dentist, receptionist, dental assistant, billing admin, and inactive status at lines 20, 27, 34, 35, 41, 124. |
| `src/lib/validations/staff-membership.ts` | Strict staff create, role, and status input schemas | VERIFIED | Create, role-update, and status-update schemas present at lines 27, 34, 39; lifecycle input limited to `ACTIVE`/`INACTIVE` at line 13. |
| `src/lib/auth/capabilities.ts` | Canonical capability names and role map | VERIFIED | Capability list and role map present; `patients.read`, `billing.read`, `ai.review`, and `hasCapability` verified at lines 6, 12, 15, 73. |
| `src/lib/auth/require-capability.ts` | Shared clinic-scoped auth helpers | VERIFIED | Uses `getCurrentClinicContext` and `hasCapability`; exports `assertCapability`, `requireCapabilityForContext`, and `requireCapability`. |
| `src/lib/staff/staff-memberships.ts` | Server-only clinic-scoped staff DAL | VERIFIED | Lists only approved display fields, scopes all mutations by `clinicId`, uses `requireCapability`, and has no delete path. |
| `src/app/settings/staff/actions.ts` | Thin server actions with action-level re-authorization and audit writes | VERIFIED | Uses `"use server"`, `requireOwner`, DAL delegation, audit events, revalidation, and redirect status tokens. |
| `src/app/settings/staff/page.tsx` | Owner-only Staff Roles page | VERIFIED | Calls `requireOwner`, loads DAL-backed page data, renders approved fields and create/role/status controls; no delete or invite UI found. |
| `src/lib/audit/audit-log.ts` | Minimal redacted staff metadata support | VERIFIED | Whitelist includes role/status tokens at lines 23-26 and sanitizes each token before writing. |
| `src/app/settings/page.tsx` | Narrow navigation entry to Staff Roles | VERIFIED | Owner-only Staff Roles callout and `/settings/staff` link present at lines 171-180. |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `src/lib/validations/staff-membership.ts` | `prisma/schema.prisma` | Role/status values align with canonical enums | WIRED | Validation role values mirror Prisma enum values; status mutation input is limited to approved lifecycle targets. |
| `prisma/seed.ts` | `prisma/schema.prisma` | Seeded memberships satisfy `clinicId_userId` uniqueness | WIRED | Seed upserts use `clinicId_userId` at lines 116 and 153. |
| `src/lib/auth/require-capability.ts` | `src/lib/auth/current-clinic.ts` | ACTIVE membership-based clinic resolution | WIRED | `requireCapability` calls `getCurrentClinicContext`; resolver filters `status: MembershipStatus.ACTIVE`. |
| `src/lib/auth/require-capability.ts` | `src/lib/auth/capabilities.ts` | Shared role-to-capability enforcement | WIRED | `assertCapability` delegates to `hasCapability`. |
| `src/app/settings/staff/actions.ts` | `src/lib/staff/staff-memberships.ts` | Thin actions delegate to DAL | WIRED | Multiline import and DAL calls present at `src/app/settings/staff/actions.ts:11` through `:15`, and actions call create/update functions. |
| `src/lib/staff/staff-memberships.ts` | `src/lib/auth/require-capability.ts` | DAL authorization uses shared capability checks | WIRED | DAL calls `requireCapability("staff.read")` and `requireCapability("staff.write")`. |
| `src/app/settings/staff/actions.ts` | `src/lib/audit/audit-log.ts` | Minimal staff audit events | WIRED | `writeAuditLog` calls for `created`, `role_changed`, and `status_changed` are present. |
| `src/app/settings/page.tsx` | `src/app/settings/staff/page.tsx` | Narrow settings navigation | WIRED | `/settings/staff` link present at line 178. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| --- | --- | --- | --- | --- |
| `src/app/settings/staff/page.tsx` | `data.staff` | `getStaffRolesPageData()` -> `listStaffMemberships()` -> Prisma `staffMembership.findMany` filtered by current `clinicId` | Yes | FLOWING |
| `src/lib/staff/staff-memberships.ts` | Staff list DTO | Prisma select of membership `id`, `role`, `status`, `jobTitle`, and related user `fullName`/`email` | Yes | FLOWING |
| `src/app/settings/staff/actions.ts` | Mutation results | DAL create/update/status functions return scoped mutation metadata for audit writes | Yes | FLOWING |
| `src/lib/audit/audit-log.ts` | Audit metadata | Server actions pass whitelisted role/status fields; sanitizer drops unapproved keys | Yes | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| --- | --- | --- | --- |
| Capability boundary is narrower for billing and AI review than patient read | `node -e "...capability boundary check..."` | `patients.read=5, billing.read=1, ai.review=2` | PASS |
| Staff DAL uses capability checks and clinicId filters, with no delete path | `node -e "...staff DAL static check..."` | `staff DAL uses capability checks and clinicId filters; no delete path` | PASS |
| Staff mutation actions re-authorize owner access | `node -e "...action requireOwner check..."` | `all staff mutation actions re-authorize owner access` | PASS |
| Seed data covers MVP roles and inactive membership | `node -e "...seed role/status check..."` | `seed covers MVP roles and inactive membership` | PASS |
| Full browser route/action behavior | Not run | Requires dev server and database identity switching | ? SKIP |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| --- | --- | --- | --- | --- |
| STAF-01 | 02-01, 02-03 | Clinic owner can invite or create staff memberships within the current clinic | SATISFIED | Direct local/demo create flow is implemented through owner-guarded action and clinic-scoped DAL; no real invite scope was required by phase context. |
| STAF-02 | 02-01, 02-03 | Authorized admin can assign one MVP role to each clinic membership | SATISFIED | Role validation includes all MVP roles; role-update action and DAL update only the `role` field inside current clinic. |
| STAF-03 | 02-02, 02-03, 02-04 | Users with inactive or missing clinic membership cannot access clinic routes or actions | SATISFIED | Current clinic resolver requires an ACTIVE membership; page, settings actions, staff actions, and DAL paths call owner/capability helpers. |
| STAF-04 | 02-02, 02-03, 02-04 | Authorized actions are enforced through shared clinic-scoped capabilities rather than scattered inline role checks | SATISFIED | Capability map and guards are centralized; staff DAL uses `requireCapability`; only owner-specific route/action guard uses `requireOwner`. |
| STAF-05 | 02-02, 02-04 | Billing and AI review permissions are more restrictive than general patient viewing when required by workflow | SATISFIED | Static role map grants `patients.read` to all five roles, `billing.read` to owner/billing admin, and `ai.review` to owner/dentist. |

No orphaned Phase 2 requirements were found in `.planning/REQUIREMENTS.md`; STAF-01 through STAF-05 are all claimed by phase plans and accounted for above.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| _None blocking_ | - | - | - | No TODO/FIXME/placeholders, destructive staff delete methods, custom permissions model, invite-token model, or hollow hardcoded data path found in Phase 2 files. `return null` occurrences are normal optional parsing/UI helper returns, not stubs. |

### Human Verification Required

### 1. Owner Staff Roles Browser Flow

**Test:** Seed demo data, run the app, load `/settings/staff` as the default owner, create a staff membership, update a role, deactivate it, then reactivate it.
**Expected:** The page shows current clinic staff, persists each change, records audit events, and never offers delete or invite controls.
**Why human:** No Playwright/Vitest browser coverage exists; Server Actions need a running app and database.

### 2. Non-Owner And Inactive Denial Smoke Test

**Test:** Temporarily set `DEMO_USER_EMAIL` to seeded active non-owner and inactive users, then attempt `/settings/staff` and staff mutation submissions.
**Expected:** Both page and mutation paths fail closed with generic safe denial.
**Why human:** Requires runtime identity switching and route/action exercise against the app.

### 3. Staff Roles UI Quality

**Test:** Inspect `/settings/staff` on desktop and mobile widths.
**Expected:** UI remains narrow, owner-only, clinic-scoped, responsive, and limited to the approved fields and controls.
**Why human:** Visual appearance and interaction quality cannot be proven by static source checks.

### Gaps Summary

No implementation gaps were found. The phase achieves the code-level goal: canonical staff memberships, role assignment, shared capability authorization, owner-only staff management, clinic-scoped DAL mutations, restricted billing/AI review capability boundaries, and non-destructive lifecycle controls are all present and wired. Final status is `human_needed` only because browser UAT is still required.

---

_Verified: 2026-04-25T04:55:01Z_
_Verifier: Claude (gsd-verifier)_
