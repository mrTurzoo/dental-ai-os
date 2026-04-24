# Pitfalls Research

**Domain:** Privacy-first multi-tenant dental clinic SaaS
**Researched:** 2026-04-25
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Tenant checks added after schema work

**What goes wrong:**
Clinic isolation becomes a convention instead of an enforced invariant, making cross-clinic leakage likely.

**Why it happens:**
Teams model entities first and try to layer tenancy onto queries later.

**How to avoid:**
Make `clinicId` part of every clinic-owned model, add indexes early, and validate same-clinic relations in domain services.

**Warning signs:**
Queries fetch by `id` alone, child records omit `clinicId`, or Prisma relations span clinics without explicit checks.

**Phase to address:**
Phase 1

---

### Pitfall 2: RBAC treated as UI polish

**What goes wrong:**
Unauthorized users can still hit sensitive routes or mutations even if the interface hides actions.

**Why it happens:**
Teams couple permission behavior to visible buttons instead of server boundaries.

**How to avoid:**
Resolve capabilities through membership and enforce them in route guards, server actions, and domain services.

**Warning signs:**
Role strings appear inline across many files or there is no shared permission map.

**Phase to address:**
Phase 2

---

### Pitfall 3: Audit logging delayed until the audit module

**What goes wrong:**
Patient, billing, and AI actions ship without reliable historical traceability.

**Why it happens:**
Audit logs are mistaken for a reporting screen instead of action-time infrastructure.

**How to avoid:**
Introduce audit writers before the first sensitive workflow and keep the audit UI as a later read-only consumer.

**Warning signs:**
Sensitive mutations exist with no event emission contract or summary model.

**Phase to address:**
Phases 1-2

---

### Pitfall 4: AI scope creeps into medically-adjacent automation

**What goes wrong:**
The product begins to imply diagnosis, treatment advice, or auto-applied operational actions.

**Why it happens:**
AI feels easy to expand once the provider call works.

**How to avoid:**
Keep AI inputs minimal, outputs draft-only, approvals explicit, and prohibited use cases documented in code and UX.

**Warning signs:**
Prompt builders accept broad record dumps or UI copy implies correctness instead of review.

**Phase to address:**
Phase 8

---

### Pitfall 5: Dashboard built before operational truth exists

**What goes wrong:**
The product gets a glossy summary screen backed by weak or inconsistent underlying records.

**Why it happens:**
Dashboard UI is easier to demo than tenant-safe domain workflows.

**How to avoid:**
Follow the documented build order and only ship the dashboard after settings and RBAC are trustworthy.

**Warning signs:**
Mock metrics appear before patient, appointment, or billing models are stable.

**Phase to address:**
Phase 3

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Storing money in floats | Fast initial coding | Billing drift and rounding defects | Never |
| Skipping synthetic seed strategy | Faster first migration | Harder local testing and policy drift toward real data | Never |
| Putting business rules directly in route files | Less upfront structure | Painful reuse, inconsistent validation, weak testing seams | Only for trivial throwaway prototypes, not this project |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| PostgreSQL with Prisma | Modeling relations without tenant-aware indexes and uniqueness | Design around `clinicId`, composite indexes, and Decimal money fields |
| OpenAI API | Sending broad record context because it is convenient | Build sanitized, bounded prompts from approved fields only |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Missing `clinicId` compound indexes | Slow patient and appointment list views | Add compound indexes during schema design | Early, once records grow beyond trivial demo sizes |
| Dashboard queries that join everything | Slow landing pages and expensive re-renders | Use narrow summary queries and role-specific views | As soon as multiple operational modules contain real data |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Using auth state without clinic membership checks | Cross-tenant or role-inappropriate access | Require membership resolution before any clinic data access |
| Logging free-text notes or prompts | Sensitive content leakage in logs | Log minimal IDs, summaries, and redacted metadata only |
| Reusing caches without tenant keys | Data bleed between clinics | Scope all caches and loaders by clinic context |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Oversized empty dashboard layouts | Staff cannot scan operational work quickly | Use dense, high-signal layouts built for day-to-day clinic tasks |
| AI copy that sounds authoritative | Staff may over-trust drafts | Label outputs clearly as draft-only and human-reviewed |
| Permission failures surfaced too late | Users hit dead ends after navigating deep into flows | Gate navigation and actions consistently up front |

## "Looks Done But Isn't" Checklist

- [ ] **Clinic settings:** Verify downstream modules can read saved defaults instead of falling back to hidden constants.
- [ ] **RBAC:** Verify server actions and queries reject unauthorized access even if the UI is bypassed.
- [ ] **Audit capture:** Verify events exist for sensitive actions before the audit log screen ships.
- [ ] **AI assistant:** Verify approval, rejection, and discard states exist before exposing generated drafts.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Tenant checks added late | HIGH | Backfill `clinicId`, repair queries, and re-test all cross-entity flows |
| Audit capture delayed | HIGH | Add event writers to each sensitive workflow and reconstruct what history is still recoverable |
| Dashboard-first sequencing | MEDIUM | Pause UI expansion and finish the missing domain and permission foundations |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Tenant checks added after schema work | Phase 1 | Prisma models and domain services always carry and validate `clinicId` |
| RBAC treated as UI polish | Phase 2 | Unauthorized server actions and pages fail safely |
| Audit logging delayed until the audit module | Phases 1-2 | Sensitive modules emit audit events before the read-only log UI exists |
| AI scope creeps into automation | Phase 8 | AI features remain draft-only with explicit review states |
| Dashboard built before operational truth exists | Phase 3 | Dashboard metrics read from real clinic-scoped domain records |

## Sources

- `docs/SECURITY.md`
- `docs/AI_POLICY.md`
- `docs/MVP_SCOPE.md`
- `docs/DATA_MODEL.md`
- `AGENTS.md`

---
*Pitfalls research for: privacy-first multi-tenant dental clinic SaaS*
*Researched: 2026-04-25*
