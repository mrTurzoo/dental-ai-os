---
phase: 01-foundation-and-clinic-settings
plan: "01"
subsystem: database
tags: [prisma, postgres, nextjs, zod, server-only]
requires: []
provides:
  - Prisma 7 schema and datasource config for the Phase 1 tenant foundation
  - Server-only Prisma singleton for App Router data access
  - Tenant-scoped Clinic, ClinicSettings, User, StaffMembership, and AuditLog models
affects: [clinic-settings, auth, audit, seed-data]
tech-stack:
  added: [prisma, "@prisma/client", "@prisma/adapter-pg", pg, zod, server-only]
  patterns: [server-only DAL, Prisma singleton, Prisma 7 config file]
key-files:
  created: [prisma.config.ts, src/lib/db/prisma.ts]
  modified: [package.json, package-lock.json, prisma/schema.prisma]
key-decisions:
  - "Kept the Phase 1 schema limited to the approved clinic, settings, user, membership, and audit foundation models."
  - "Adopted Prisma 7's prisma.config.ts datasource pattern to keep schema validation compatible with the installed CLI."
  - "Used a server-only Prisma singleton with the PostgreSQL driver adapter so App Router server code can reuse a single client safely."
patterns-established:
  - "Prisma access stays inside server-only modules that own environment reads and return minimal data shapes."
  - "Clinic-owned tables carry explicit clinicId fields plus tenant-oriented composite indexes."
requirements-completed: [FND-01, FND-02]
duration: 4 min
completed: 2026-04-25
---

# Phase 1 Plan 1: Prisma Foundation Summary

**Prisma 7 tenant foundation with clinic-scoped schema models, datasource config, and a reusable PostgreSQL client singleton**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-25T05:59:32+06:00
- **Completed:** 2026-04-25T06:03:28+06:00
- **Tasks:** 3
- **Files modified:** 5

## Accomplishments
- Added the Phase 1 foundation packages for Prisma, validation, and server-only data access modules.
- Authored the approved Phase 1 PostgreSQL schema with explicit clinic tenancy, uniqueness rules, and audit-ready indexes.
- Created a shared server-only Prisma client singleton compatible with Prisma 7's PostgreSQL adapter requirement.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add the Phase 1 data-layer dependencies** - `d861651` (chore)
2. **Task 2: Author the PostgreSQL-ready Phase 1 Prisma schema** - `f6c5aef` (feat)
3. **Task 3: Create the shared server-only Prisma client module** - `ace21be` (feat)

**Plan metadata:** Pending

## Files Created/Modified
- `package.json` - Declares the Prisma, adapter, validation, and server-only dependencies used by the foundation layer.
- `package-lock.json` - Locks the installed dependency graph for the Prisma 7 foundation setup.
- `prisma/schema.prisma` - Defines the approved Phase 1 enums, tenant-safe models, relations, and indexes.
- `prisma.config.ts` - Configures the Prisma 7 datasource URL outside the schema file.
- `src/lib/db/prisma.ts` - Exposes a server-only Prisma singleton built with the PostgreSQL adapter.

## Decisions Made
- Limited the schema to the documented Phase 1 entities so later modules do not leak into the foundation milestone.
- Used `prisma-client-js` with a Prisma 7 config file because the plan's `@prisma/client` import contract still fits the repo while remaining compatible with the installed CLI.
- Centralized the database connection fallback inside `src/lib/db/prisma.ts` so no other module needs direct environment access.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added Prisma 7 datasource config outside the schema**
- **Found during:** Task 2 (Author the PostgreSQL-ready Phase 1 Prisma schema)
- **Issue:** Prisma 7 rejected `datasource.url` inside `schema.prisma`, so the planned schema shape could not validate as written.
- **Fix:** Removed the schema `url` field and added `prisma.config.ts` with the datasource URL configuration expected by Prisma 7.
- **Files modified:** `prisma/schema.prisma`, `prisma.config.ts`
- **Verification:** `npx prisma format`, `npx prisma validate`
- **Committed in:** `f6c5aef` (part of task commit)

**2. [Rule 3 - Blocking] Added PostgreSQL driver adapter dependencies for Prisma 7 runtime**
- **Found during:** Task 3 (Create the shared server-only Prisma client module)
- **Issue:** Prisma 7 requires a database driver adapter at runtime, so the planned singleton pattern would not be able to create a working client with `@prisma/client` alone.
- **Fix:** Installed `@prisma/adapter-pg` and `pg`, then instantiated `PrismaClient` with a `PrismaPg` adapter in the shared server-only module.
- **Files modified:** `package.json`, `package-lock.json`, `src/lib/db/prisma.ts`
- **Verification:** `npx prisma generate`, `npm run lint`
- **Committed in:** `ace21be` (part of task commit)

---

**Total deviations:** 2 auto-fixed (2 blocking)
**Impact on plan:** Both fixes were required for Prisma 7 compatibility. The Phase 1 scope stayed the same and no product surface area expanded.

## Issues Encountered
- Prisma 7's CLI no longer accepts `datasource.url` in `schema.prisma`, so the foundation needed the newer config-file pattern to validate successfully.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Ready for the wave 2 validation, audit, seed, and current-clinic authorization plans.
- A local PostgreSQL instance or `DATABASE_URL` will still be needed for future migrate and seed commands.

---
*Phase: 01-foundation-and-clinic-settings*
*Completed: 2026-04-25*
