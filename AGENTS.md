<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Dental AI OS Project Instructions

## Project Overview

Dental AI OS is a complete AI-powered multi-tenant SaaS for dental clinics. Build the product as a privacy-first, production-oriented healthcare platform with AI-assisted workflows, while using demo and mock data only during development.

This file is the operating guide for Codex, Cursor, and future coding agents working in this repository. Follow these instructions before implementing product features.

## Core Product Principles

- Treat Dental AI OS as a professional clinic operations platform, not a toy demo.
- Prioritize privacy, correctness, traceability, and safe defaults over speed.
- Design for multi-tenant clinic separation from day one.
- Use AI to assist staff workflows, never to replace clinician judgment.
- Keep implementation modular so product modules can evolve independently.

## Mandatory Workflow

Do not build application features before the required documentation is materially maintained. Documentation is a hard gate in this repository.

Always maintain these files in this order before implementing or expanding app modules:

1. `docs/PRD.md`
2. `docs/MVP_SCOPE.md`
3. `docs/DATA_MODEL.md`
4. `docs/SECURITY.md`
5. `docs/AI_POLICY.md`

Rules:

- If requirements change, update the docs before updating code.
- If the docs are missing, empty, outdated, or unclear, stop and fix the docs first.
- Do not implement unstated features before the documentation explicitly authorizes them.
- Start building modules only after the documentation set above is complete and aligned.

## Required Build Order

After the required docs are complete, build product modules in this order:

1. Clinic settings
2. Staff roles
3. Dashboard
4. Patient CRM
5. Appointments
6. Treatments
7. Billing
8. AI assistant
9. Audit logs

Do not skip ahead unless the documentation is updated to justify the dependency or sequencing change.

## Stack And Architecture Rules

- Framework: Next.js App Router.
- Language: TypeScript with strict typing.
- Styling: Tailwind CSS.
- UI system: shadcn/ui components and patterns.
- Database: PostgreSQL.
- ORM: Prisma.
- AI provider: OpenAI API.
- Testing direction: Vitest and Playwright will be added later; write code that is easy to test.

Implementation rules:

- Prefer Server Components by default.
- Use Client Components only when interactivity or browser-only APIs require them.
- Keep code modular and domain-oriented.
- Prefer shared primitives, typed utilities, and reusable domain modules over duplicated logic.
- Add dependencies only when clearly justified.
- Do not introduce unnecessary libraries for functionality the platform already provides.

## Multi-Tenant And Data Rules

- Multi-tenancy is required from day one.
- Every clinic-owned record must include `clinicId`.
- Enforce clinic isolation in data access, business logic, and UI flows.
- Never assume a single-clinic deployment model.
- Design schema, queries, services, and permissions so tenant boundaries are explicit.

Clinic-owned entities include, at minimum:

- Patients
- Appointments
- Treatments
- Billing records
- Staff memberships
- AI-generated work artifacts
- Audit log entries
- Clinic settings

## Privacy, Security, And Compliance Rules

- Healthcare privacy is a first-class requirement.
- Use demo data and mock data only. No real patient data is allowed in development, tests, seeds, fixtures, screenshots, or prompts.
- Do not log patient-sensitive information.
- Minimize sensitive data exposure in server logs, client logs, analytics, traces, and error payloads.
- Use role-based access control for all staff-facing product areas.
- Apply least-privilege access patterns across routes, server actions, APIs, and database operations.

Audit logging is required for actions involving:

- Patients
- Appointments
- Billing
- Treatments
- AI actions

Audit logs should capture who acted, what changed, when it happened, and which clinic the event belongs to, without storing unnecessary patient-sensitive content.

## AI Safety Policy

- AI features are assistant features, not autonomous care systems.
- No autonomous diagnosis, treatment planning, or clinical decision-making.
- AI outputs must be draft-only and require human review and approval before they are used operationally.
- Present AI-generated content as suggestions, summaries, or drafts with clear review expectations.
- Avoid prompting patterns or UX that imply medical certainty.
- Do not send real patient-sensitive data to AI systems.

## Product Module Expectations

The platform includes these core modules:

- Dashboard
- Patient CRM
- Appointments
- Treatments
- Billing
- AI assistant
- Staff roles
- Clinic settings
- Audit logs

When building modules:

- Respect the required module order in this file.
- Keep each module scoped, typed, and isolated behind clear interfaces.
- Add auditability and RBAC from the start rather than retrofitting later.
- Ensure module behavior respects clinic boundaries and privacy constraints.

## UI And UX Direction

Build a premium healthcare SaaS interface for dental clinics.

Design rules:

- Use a clean white or light dashboard aesthetic.
- Use shadcn/ui components as the default UI building blocks.
- Keep layouts responsive across desktop, tablet, and mobile.
- Avoid oversized spacing and empty-feeling layouts.
- Avoid nested card bloat and over-fragmented dashboards.
- Maintain clear visual hierarchy and dense-but-readable information design.
- Keep the product feeling professional, modern, and operationally credible for a dental clinic environment.

## Engineering Expectations

- Keep TypeScript strict and avoid `any` unless there is a documented, temporary reason.
- Favor clear boundaries between app, domain, data, auth, audit, and AI layers.
- Prefer explicit types, schemas, and validation at system boundaries.
- Keep server logic close to the domain and avoid leaking database details into presentation code.
- Write code that can later support Vitest unit coverage and Playwright end-to-end coverage.
- After code changes, run lint and typecheck where available.

## Working Rules For Agents

- Read the relevant version-matched Next.js docs in `node_modules/next/dist/docs/` before making framework-level decisions.
- Treat this repository as documentation-driven: docs first, code second.
- Do not edit unrelated files when the task is documentation-only.
- Make the smallest change that fully satisfies the documented requirement.
- Preserve existing repo conventions unless the documentation intentionally changes them.
- When a feature touches privacy, tenant isolation, AI behavior, or permissions, be explicit rather than implicit.

## Definition Of Done For Future Work

Future implementation work in this repository is only considered acceptable when:

- The required docs are current first.
- The feature respects multi-tenant boundaries.
- Clinic-owned records include `clinicId`.
- RBAC is enforced.
- Required audit logging is present.
- No patient-sensitive information is logged.
- AI behavior remains draft-only and human-approved.
- UI quality matches the intended premium healthcare SaaS direction.
