---
phase: 02
slug: staff-roles-and-rbac
status: approved
shadcn_initialized: false
preset: healthcare-slate-emerald
created: 2026-04-25
---

# Phase 02 - UI Design Contract

> Visual and interaction contract for the Staff Roles and RBAC phase. This spec locks the owner-only staff management experience before execution so the phase does not devolve into ad-hoc admin UI.

---

## Phase Surface

This UI contract applies to:

- `src/app/settings/staff/page.tsx`

This UI contract does **not** authorize:

- visual redesign of `src/app/settings/page.tsx`
- design-driven changes to Prisma models or seed structure
- design-driven changes to auth, capability, audit, validation, or server action logic
- a dashboard redesign
- a broad employee directory
- invite/onboarding UX
- self-service staff profile editing
- cross-clinic switching UI

---

## Product Posture

The Staff Roles page should feel like a controlled operations console for clinic ownership, not a people-social page and not a generic CRUD scaffold.

The visual tone should communicate:

- authority
- calm operational clarity
- low error risk
- healthcare-adjacent professionalism

The page should read as:

- owner-only
- clinic-scoped
- reversible for status changes
- careful with access changes

---

## Design System

| Property | Value |
|----------|-------|
| Tool | shadcn/ui patterns with Tailwind-first implementation if generator is still not initialized |
| Preset | custom healthcare-slate-emerald |
| Component library | radix-compatible/shadcn composition patterns |
| Icon library | lucide |
| Font | Plus Jakarta Sans |

Implementation guidance:

- Prefer shadcn-style primitives for buttons, inputs, select, table, badge, separator, and alert patterns.
- If shadcn is not initialized at execution time, reproduce the same visual hierarchy with repo-native Tailwind markup rather than blocking the phase.
- Avoid stacked card mazes. One page shell, one main data surface, and a small number of clearly separated action regions is the target.
- Keep all UI/layout polish inside `src/app/settings/staff/page.tsx`; any non-page file edits must be functional rather than aesthetic.

---

## Layout Contract

Desktop layout:

- One page shell with a strong header band, one management summary strip, and one primary staff table surface.
- Direct-create form should sit above the table or in a compact adjacent panel, but remain visibly secondary to the staff list.
- Role/status actions should be inline and dense, not hidden behind excessive menus unless the row becomes crowded.
- The page should not introduce dashboard KPIs, sidebar navigation, or multi-panel admin chrome.

Tablet layout:

- Preserve the table/list-first mental model.
- Collapse supporting metadata into wrapped row stacks before converting to card spam.

Mobile layout:

- Convert the table to structured row blocks only when necessary.
- Keep the same field order everywhere: `name`, `email`, `role`, `status`, `job title`.
- Actions must stay obvious and reachable without horizontal scrolling where practical.

Density rules:

- Dense-but-readable beats airy marketing spacing.
- Use visual grouping to show "staff list" versus "new staff" versus "status safety" without over-carding.
- Keep no more than one primary CTA on screen at a time.
- Avoid oversized section padding and avoid nested cards inside cards.

---

## Spacing Scale

Declared values (must be multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon gaps, badge padding |
| sm | 8px | Inline spacing, compact form gaps |
| md | 16px | Default control and text spacing |
| lg | 24px | Section padding |
| xl | 32px | Major layout gaps |
| 2xl | 48px | Header-to-content separation |
| 3xl | 64px | Page-level outer rhythm |

Exceptions: none

Specific layout rules:

- Page shell horizontal padding: `24px` desktop, `20px` tablet, `16px` mobile
- Primary header padding: `24px`
- Table row height target: `52px` to `60px`
- Form field vertical rhythm: `16px`
- Section-to-section spacing: `24px` or `32px`, never arbitrary values

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body | 14px | 500 | 1.5 |
| Label | 12px | 700 | 1.4 |
| Heading | 24px | 700 | 1.2 |
| Display | 32px | 700 | 1.1 |

Additional type rules:

- Section headings should feel operational, not editorial.
- Labels should use uppercase sparingly for metadata chips and table-eyebrow text only.
- Table body text should prioritize legibility over visual flourish.
- Use a stronger weight for names and role/state markers than for supporting metadata.

Tone through type:

- Names: semibold
- Emails/job titles: regular or medium
- Status badges and owner-only framing: bold and compact

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | `#F4F7F5` | App background, page canvas |
| Secondary (30%) | `#FFFFFF` | Main surfaces, table background, form panels |
| Accent (10%) | `#17624A` | Primary CTA, active focus states, owner-only highlights |
| Destructive | `#B5474F` | Deactivate actions and destructive confirmations only |

Supporting neutrals:

- Ink: `#102A22`
- Body copy: `#46615A`
- Border: `#D8E2DD`
- Muted surface: `#ECF2EE`
- Warning amber: `#B7791F`

Accent reserved for:

- primary submit button
- active focus ring
- owner-only pill or workspace label
- table-row emphasis when a recently changed record returns with success state

Never use accent for:

- every link
- passive badges
- all role labels
- decorative gradients across the whole page

Status color contract:

- `ACTIVE`: muted green surface with dark green text
- `INACTIVE`: warm gray or desaturated rose-gray surface
- Role badges: neutral or softly tinted by type, never rainbow-coded

---

## Component Contract

Page header:

- Eyebrow should explicitly say owner-only or clinic access control
- Headline should be `Staff Roles`
- Supporting copy should explain clinic-scoped membership management in one short paragraph

Summary strip:

- Show current clinic slug or workspace
- Show total active staff count if available
- Show a short reminder that access changes are clinic-scoped and audited
- Do not surface any extra staff profile attributes in the summary area.

Create staff form:

- Fields: full name, email, role, job title
- Primary action: create staff membership
- Use a compact two-column desktop form if space allows
- Include subtle helper text that creation is for demo/local workflows in this phase

Staff list:

- Primary presentation is a table on larger screens
- Required visible columns: `name`, `email`, `role`, `status`, `jobTitle`
- No other staff attributes may be displayed on the page for Phase 2
- Action area should support role update and deactivate/reactivate without opening a separate edit screen

Action controls:

- Role change can be inline select + save, or row action with quick form
- Status change should look more cautionary than role change
- Reactivate should feel restorative, not promotional

Feedback states:

- Success notices should be compact and near the top of the page
- Validation issues should point to what needs correction without echoing unsafe details
- Authorization failure copy should remain generic and safe

---

## Interaction Contract

Primary workflow order:

1. Owner lands on Staff Roles page
2. Owner sees current clinic staff list immediately
3. Owner can add a membership in-place
4. Owner can update a role inline
5. Owner can deactivate/reactivate with explicit reversible intent

Interaction rules:

- Favor inline edits over modal-heavy flows
- Use confirmation only for deactivate if the execution feels one-click risky
- Do not require confirmation for harmless read/list interactions
- Keep server round-trips legible through visible pending/disabled states on the active control only

State-change seriousness:

- Role changes: important but routine
- Status changes: higher caution
- No delete affordance anywhere

Accessibility rules:

- Focus rings must use accent color with visible contrast
- Status badges must not rely on color alone
- Buttons and select controls must keep accessible names tied to the affected staff row

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | Add Staff Member |
| Empty state heading | No staff memberships yet |
| Empty state body | Add the first clinic staff membership to start assigning access for this workspace. |
| Error state | This access change could not be completed safely. Review the entry and try again. |
| Destructive confirmation | Deactivate staff membership: This removes active clinic access without deleting the membership record. |

Additional copy rules:

- Use "staff membership" more often than "user" in the UI.
- Use "deactivate" and "reactivate", never "remove" or "delete".
- Use "current clinic" or "this workspace" to reinforce tenant scoping.
- Avoid language that implies email delivery, invite acceptance, or autonomous permissions.
- Avoid language that implies a broad employee directory or HR-style profile management.

Microcopy examples:

- Owner-only pill: `Clinic owner controls`
- Audit reminder: `Membership changes are recorded with minimal audit metadata.`
- Local workflow helper: `Phase 2 uses direct local/demo staff creation only.`

---

## Visual Character

The page should avoid looking like:

- a generic SaaS billing table
- a marketing landing page
- a dark-mode hacker admin panel
- a sparse prototype with oversized whitespace

The page should instead feel like:

- a premium healthcare operations panel
- clear enough for front-desk administration
- serious enough for access control
- modern without becoming ornamental

Approved visual cues:

- soft medical greens
- slate typography
- restrained surface layering
- precise borders
- subtle background wash or radial tint near the page header only

Disallowed cues:

- purple gradients
- neon accents
- oversized KPI cards
- playful avatar stacks
- decorative illustrations
- dashboard-style shells
- employee-directory browsing patterns

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| shadcn official | button, input, select, table, badge, alert, separator | not required |
| none | none | not required |

If execution introduces third-party registry blocks beyond official shadcn:

- inspect with `shadcn view`
- diff the generated output before adoption
- reject anything that adds visual noise or broad dependency creep for this narrow phase

---

## Checker Sign-Off

- [x] Dimension 1 Copywriting: PASS
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS
- [x] Dimension 6 Registry Safety: PASS

**Approval:** approved 2026-04-25
