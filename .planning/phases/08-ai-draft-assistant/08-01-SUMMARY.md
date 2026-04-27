---
phase: 08-ai-draft-assistant
plan: "01"
subsystem: ai
tags: [ai, prisma, zod, lifecycle, seed-data]

requires:
  - phase: 07-billing-operations
    provides: clinic-scoped operational records, RBAC posture, and safe demo seed patterns
provides:
  - AiArtifact Prisma schema with tenant ownership and review statuses
  - Server-only AI artifact lifecycle helpers
  - Strict AI draft request, list filter, and review validation contracts
  - Demo-only generated and reviewed AI artifact seed rows
affects: [ai-draft-assistant, audit-log-experience, dashboard, patient-crm, appointments, treatments]

tech-stack:
  added: []
  patterns:
    - server-only AI domain helper modules
    - strict Zod validation boundaries for AI draft workflows
    - sanitized AI artifact provenance fields

key-files:
  created:
    - src/lib/ai/lifecycle.ts
    - src/lib/validations/ai.ts
  modified:
    - prisma/schema.prisma
    - prisma/seed.ts

key-decisions:
  - "AiArtifact status is limited to GENERATED, APPROVED, REJECTED, and DISCARDED."
  - "AI artifacts store sanitized provenance through inputSummary and sanitizedPromptSnapshot, not raw source payloads."
  - "Synthetic seed artifacts cover generated, approved, and rejected review states without provider configuration."

patterns-established:
  - "AI lifecycle helpers centralize reviewability around GENERATED-only artifacts."
  - "AI validation exports literal value arrays for downstream UI and DAL contracts."

requirements-completed: [AI-01, AI-02, AI-03, AI-04]

duration: 10 min
completed: 2026-04-27
---

# Phase 08 Plan 01: AI Artifact Foundation Summary

**Tenant-owned AI artifacts with bounded draft types, generated-only review transitions, strict request/review validation, and demo-only sanitized seed drafts**

## Performance

- **Duration:** 10 min
- **Started:** 2026-04-27T11:24:18Z
- **Completed:** 2026-04-27T11:34:32Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments

- Added `AiArtifact`, `AiArtifactStatus`, and `AiArtifactType` to Prisma with explicit `clinicId`, requester/reviewer membership relations, optional patient/appointment/treatment links, and tenant-scoped indexes.
- Added server-only lifecycle helpers for generated, closed, and reviewable artifact states.
- Added strict Zod validation for AI artifact list filters, draft requests, and review decisions with bounded optional text fields.
- Seeded three synthetic AI artifacts for generated, approved, and rejected states without live provider calls or unsafe source payload storage.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add AI artifact schema and relations** - `24aa51e` (feat)
2. **Task 2: Create AI lifecycle and validation contracts** - `b56c84c` (feat)
3. **Task 3: Seed synthetic AI artifacts** - `ca751e8` (feat)

**Plan metadata:** this commit (docs)

## Files Created/Modified

- `prisma/schema.prisma` - Adds AI artifact enums, model, relations, and tenant-scoped indexes.
- `src/lib/ai/lifecycle.ts` - Exports review lifecycle helpers and closed-state labels.
- `src/lib/validations/ai.ts` - Exports strict AI list, request, and review schemas plus inferred types.
- `prisma/seed.ts` - Adds demo-only AI artifacts with templated provenance and draft-only output text.

## Decisions Made

- Followed the plan's four-status lifecycle and did not add a failed, requested, or provider-specific artifact state.
- Kept AI seed data linked to patient, appointment, and treatment context only; no financial context or automatic writeback path was added.
- Used literal validation value arrays independent of Prisma imports so request/review schemas remain stable UI and DAL contracts.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Regenerated Prisma client after schema enum addition**
- **Found during:** Task 2 (Create AI lifecycle and validation contracts)
- **Issue:** TypeScript could not import `AiArtifactStatus` from `@prisma/client` until the generated Prisma client reflected the new schema.
- **Fix:** Ran `npx prisma generate`; no tracked generated files changed because the client output is under ignored `node_modules`.
- **Files modified:** None tracked
- **Verification:** `npm run lint` and `npx tsc --noEmit --pretty false` passed after regeneration.
- **Committed in:** `b56c84c` (task commit contains the lifecycle code that required the regenerated client)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Required for type safety after adding new Prisma enums. No product scope changed.

## Issues Encountered

- The Task 3 acceptance grep for `dateOfBirth|phone|email|addressLine|lineItems|totalAmount|amountPaid|balanceDue|diagnosis|prescription|insurance|claim|provider payload` matches pre-existing patient and billing seed fields outside the Phase 8 AI seed section. The Phase 8 diff was checked separately with the same pattern and returned no matches.
- Initial sandboxed `git add`/`git commit`, full Prisma verification, and `next build` attempts hit sandbox permission or network limits. The same commands succeeded after approved escalation.

## Verification

- `npx prisma validate` - pass
- `npm run lint` - pass
- `npx tsc --noEmit --pretty false` - pass
- `cmd /c "npx prisma validate && npm run lint && npx tsc --noEmit --pretty false"` - pass after approved escalation
- `npm run build` - pass after approved escalation
- Task acceptance greps - pass, except the broad pre-existing seed-field grep caveat documented above

## Known Stubs

None.

## Auth Gates

None.

## User Setup Required

None - no external service configuration required.

## Self-Check: PASSED

- Found `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/ai/lifecycle.ts`, and `src/lib/validations/ai.ts`.
- Found task commits `24aa51e`, `b56c84c`, and `ca751e8`.
- No unexpected tracked file deletions were detected in task commits.

## Next Phase Readiness

Ready for Plan 08-02 to build the server-only AI request service, bounded prompt construction, provider adapter, and audit-safe request path on top of this artifact foundation.

---
*Phase: 08-ai-draft-assistant*
*Completed: 2026-04-27*
