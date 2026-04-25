---
phase: 02
slug: staff-roles-and-rbac
status: complete
created: 2026-04-25
---

# Phase 2 Research: Staff Roles and RBAC

## Research Question

What needs to be true for Phase 2 planning to stay aligned with the approved context, the existing Phase 1 foundation, and the repo's current Next.js security guidance?

## Current Foundation Summary

- `prisma/schema.prisma` already contains the approved `Role` enum, `MembershipStatus` enum, `StaffMembership` model name, and `@@unique([clinicId, userId])`.
- `src/lib/auth/current-clinic.ts` already resolves clinic context through the first `ACTIVE` `StaffMembership` for the demo user and returns a small server-only context DTO.
- `src/lib/auth/require-owner.ts` already shows the preferred pattern: reuse clinic resolution, then apply a narrower authorization layer.
- `src/lib/audit/audit-log.ts` already enforces clinic-scoped actor validation and redacts metadata, but it currently whitelists status fields only and will need safe role-change metadata support for Phase 2.
- `src/app/settings/actions.ts` already follows the desired Next.js pattern: thin `"use server"` entry points, server-side validation, DAL-style Prisma access, minimal return values, and revalidation after mutation.

## Planning Conclusions

### 1. Do not redesign auth

Phase 2 should not add a real auth provider, session rewrite, invite token system, or multi-clinic switching flow. The existing demo-user resolution remains the temporary auth source. Planning should treat RBAC as an authorization layer on top of the current `ACTIVE` membership lookup, not as a replacement for it.

### 2. Put reusable authorization in `src/lib/auth/`

The cleanest extension of Phase 1 is:

- `src/lib/auth/capabilities.ts`
- `src/lib/auth/require-capability.ts`

`capabilities.ts` should define the static capability list plus the role-to-capability map. `require-capability.ts` should compose `getCurrentClinicContext()` with capability checks so pages and server actions can gate access consistently. DAL modules should reuse the same capability primitives instead of repeating inline role comparisons.

### 3. Keep staff data access in a server-only DAL

The Next.js local docs recommend doing authorization close to the data source and returning only safe DTOs. For this phase, the DAL should live in:

- `src/lib/staff/staff-memberships.ts`

That module should:

- list clinic-scoped memberships for the current clinic
- return only `name`, `email`, `role`, `status`, and `jobTitle` for page rendering
- create direct local/demo staff memberships
- update role
- deactivate/reactivate via status changes
- never support destructive delete
- validate `clinicId` on every query and mutation

### 4. Use `/settings/staff`

`/settings/staff` fits the existing information architecture better than a new root `/staff` route:

- it keeps the owner-only staff surface alongside the existing owner-only settings area
- it avoids implying broader staff self-service or clinic-wide people-directory scope
- it lets the existing settings screen optionally add a narrow link without creating a dashboard or full app shell redesign

Recommended page files:

- `src/app/settings/staff/page.tsx`
- `src/app/settings/staff/actions.ts`

### 5. Keep the capability model explicit now

The plan should lock the Phase 2 capability names so later phases inherit them instead of inventing ad hoc role logic. Recommended MVP capability set:

- `clinic.settings.read`
- `clinic.settings.write`
- `staff.read`
- `staff.write`
- `patients.read`
- `patients.write`
- `appointments.read`
- `appointments.write`
- `treatments.read`
- `treatments.write`
- `billing.read`
- `billing.write`
- `ai.request`
- `ai.review`
- `audit.read`

Recommended Phase 2 role mapping:

| Role | Key capabilities |
|------|------------------|
| `CLINIC_OWNER` | all Phase 2 capabilities |
| `DENTIST` | `patients.read`, `patients.write`, `appointments.read`, `treatments.read`, `treatments.write`, `ai.request`, `ai.review` |
| `RECEPTIONIST` | `patients.read`, `patients.write`, `appointments.read`, `appointments.write` |
| `DENTAL_ASSISTANT` | `patients.read`, `appointments.read`, `treatments.read`, `treatments.write`, `ai.request` |
| `BILLING_ADMIN` | `patients.read`, `billing.read`, `billing.write` |

This mapping satisfies the Phase 2 requirement that billing and AI review remain narrower than general patient access:

- `billing.read` / `billing.write` -> owner + billing admin only
- `ai.review` -> owner + dentist only
- `patients.read` -> broader than either of the above

### 6. Keep audit metadata minimal, but widen the whitelist slightly

Phase 2 needs three audit event families:

- membership created
- role changed
- status changed

The existing audit metadata sanitizer should stay strict, but it needs safe support for:

- `previousRole`
- `newRole`
- `previousStatus`
- `newStatus`
- `changedFields`
- correlation identifiers already allowed in Phase 1

No full user profile snapshots, no raw form payloads, and no patient data should be added.

### 7. Direct staff creation is a local identity bootstrap, not onboarding

Because real auth and invites are out of scope, "create staff" in this phase should mean:

- upsert or create a `User` by email
- create a `StaffMembership` for the current clinic
- default to safe demo/local behavior only

The page can expose a simple form with:

- full name
- email
- role
- job title

The create flow should either default the membership to `ACTIVE` or make the initial status explicit through a validated server-side default. It should not imply account activation, credential delivery, or invite acceptance.

### 8. Verification should focus on denial paths

Phase 2's highest-risk regressions are not layout issues; they are authorization gaps. The plan should explicitly verify:

- missing membership -> page/action denial
- inactive membership -> page/action denial
- non-owner membership -> owner-only staff page denial
- DAL mutation with wrong `clinicId` -> blocked
- no destructive delete path exists

## Recommended File Map

- `src/lib/validations/staff-membership.ts` -> create/update/status input schemas
- `src/lib/auth/capabilities.ts` -> capability names and role map
- `src/lib/auth/require-capability.ts` -> page/action auth helpers
- `src/lib/staff/staff-memberships.ts` -> server-only clinic-scoped staff DAL
- `src/lib/audit/audit-log.ts` -> extend safe audit metadata whitelist for role changes
- `src/app/settings/staff/actions.ts` -> thin server actions
- `src/app/settings/staff/page.tsx` -> owner-only server-rendered page
- `src/app/settings/page.tsx` -> optional narrow link to the staff page
- `prisma/seed.ts` -> synthetic users and memberships across MVP roles/statuses

## Risks To Plan Around

1. The current clinic resolver picks the first `ACTIVE` membership for the demo user. Plans must not assume real session switching or per-request clinic selection.
2. Staff creation can accidentally drift into a fake invite system. Plans should keep it framed as direct local/demo creation only.
3. Role checks can easily leak into page files, action files, and DAL files inconsistently. The plan must force all three layers to share capability primitives.
4. Audit coverage can become too verbose if raw user payloads or before/after snapshots are written. The plan must keep metadata whitelisted and token-like only.

## Validation Architecture

This repository does not yet include Vitest or Playwright, so Phase 2 validation should rely on:

- `npm run lint`
- `npx tsc --noEmit`
- `npx prisma validate`
- targeted manual RBAC smoke checks against `/settings/staff`
- grep-level verification that capability names, audit events, and non-delete lifecycle methods exist where expected

Until a test runner is added in a later phase, plan tasks should embed concrete grep-verifiable acceptance criteria and a manual verification checklist for denial paths.

## RESEARCH COMPLETE

Phase 2 can be planned without a schema or auth redesign. The safest approach is: keep `ACTIVE` membership-based clinic resolution, add a static capability map plus reusable authorization helpers, put clinic-scoped staff data access in a server-only DAL, expose a narrow owner-only `/settings/staff` page, and verify denial paths more aggressively than happy paths.
