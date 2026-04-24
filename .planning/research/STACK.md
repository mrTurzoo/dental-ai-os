# Stack Research

**Domain:** Privacy-first multi-tenant dental clinic SaaS
**Researched:** 2026-04-25
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js App Router | 16.2.4 | Full-stack web application framework | Already scaffolded in the repo, supports server-first delivery, and fits the documentation-driven SaaS architecture |
| React | 19.2.4 | UI rendering and interactive client boundaries | Matches the scaffold and supports modern App Router patterns for selective interactivity |
| TypeScript | 5.x | Static typing across app, domain, and data layers | Essential for a regulated-feeling product with RBAC, audit, and multi-tenant invariants |
| PostgreSQL | 15+ | Primary relational database | Strong fit for tenant-aware transactional workflows, relational integrity, and audit-friendly querying |
| Prisma | Pin during Phase 1 | ORM and schema workflow | Aligns with the project rules and gives typed schema, migrations, and relational modeling for clinic-scoped entities |
| Tailwind CSS | 4.x | Styling system | Already present, supports fast implementation of dense operational UI without introducing another styling layer |
| OpenAI API | Pin during Phase 8 | Draft-generation provider | Matches the approved AI provider while keeping AI functionality narrow and explicitly human-reviewed |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@prisma/client` | Match Prisma version | Typed database client | Add with Prisma during Phase 1 once the schema is defined |
| `zod` | Current stable at install time | Boundary validation | Use for server actions, form payloads, and any externalized settings JSON validation |
| `shadcn/ui` patterns | Project-selected | Accessible UI primitives | Use for forms, tables, dialogs, and dashboards once the first module UI is implemented |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Prisma Migrate | Database schema evolution | Use from the first schema change so tenancy and constraints are versioned |
| ESLint | Static quality checks | Already configured; keep lint clean after each implementation phase |
| Vitest | Unit and domain-level testing | Add when Phase 1 and Phase 2 create stable domain services worth testing |
| Playwright | End-to-end workflow verification | Add after enough UI exists to validate clinic-scoped flows end to end |

## Installation

```bash
# Phase 1 data layer
npm install @prisma/client prisma zod

# UI primitives when module UI work begins
npx shadcn@latest init

# Testing when the first stable domain flows exist
npm install -D vitest @playwright/test
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Next.js App Router | Another React meta-framework | Only if the project were not already scaffolded and team conventions strongly preferred another stack |
| Prisma | Drizzle ORM | Reasonable if the team wanted lower-level SQL control, but Prisma is already mandated in project docs |
| PostgreSQL | SQLite | Acceptable only for throwaway prototypes, not for a multi-tenant healthcare-adjacent SaaS foundation |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| SQLite as the long-term backing store | Weak fit for production-shaped tenant workflows, concurrency, and relational enforcement expectations | PostgreSQL |
| Floating-point money fields | Billing totals and balances become unreliable | Prisma `Decimal` on PostgreSQL numeric columns |
| Ad hoc role checks scattered through UI components | Creates inconsistent RBAC and access bugs | Capability mapping in shared auth and domain guards |

## Stack Patterns by Variant

**If the work is backend-heavy:**
- Prefer Server Components, server actions, and domain services
- Because tenant checks, audit capture, and data minimization belong close to the server boundary

**If a module needs dense staff interaction:**
- Use shadcn/ui primitives with small client islands
- Because the product needs professional operational UI without making entire routes client-heavy

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `next@16.2.4` | `react@19.2.4` | Already installed in the repo scaffold |
| `tailwindcss@4` | `@tailwindcss/postcss@4` | Already installed and expected by the current setup |
| Prisma version chosen in Phase 1 | PostgreSQL 15+ | Pin the exact Prisma release during implementation planning, not ad hoc during coding |

## Sources

- `package.json` - current scaffolded versions already installed in the repo
- `AGENTS.md` - stack, workflow, and build-order requirements
- `docs/PRD.md` - product and module expectations
- `docs/MVP_SCOPE.md` - MVP feature boundary and module exit conditions
- `docs/DATA_MODEL.md` - schema and tenant constraints

---
*Stack research for: privacy-first multi-tenant dental clinic SaaS*
*Researched: 2026-04-25*
