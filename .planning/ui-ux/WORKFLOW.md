# UI/UX Workflow

This workflow sits inside GSD. GSD remains the phase orchestrator; these docs define the UI/UX contract and verification evidence for UI-bearing phases.

## Before Implementation

1. Read required product docs.
2. Read the phase plan and existing UI spec.
3. Update phase UI spec if requirements changed.
4. Select allowed components.
5. Define responsive and accessibility checks.

## During Implementation

1. Follow the UI spec.
2. Keep server data access and RBAC enforcement outside presentation code.
3. Use safe copy and honest empty states.
4. Avoid introducing unapproved dependencies.

## After Implementation

1. Run lint and build where available.
2. Capture required screenshots.
3. Run accessibility checks when available.
4. Write or update phase UI review.
5. Fix HIGH and MEDIUM findings.
6. Link UI spec, screenshot manifest, UI review, accessibility notes, responsive notes, visual regression notes, and UAT notes from phase verification.

## Tooling Ramp

Start with docs and manual screenshot review. Playwright and axe are later tooling only; do not install them until a dedicated tooling phase approves the dependency change and the app has stable routes with seeded demo states.

Future tooling commands, once approved. Do not run these during documentation-only UI audit tasks:

```bash
npm install -D @playwright/test @axe-core/playwright
npx playwright install
```

Recommended scripts once tests exist:

```json
{
  "test:ui": "playwright test tests/ui",
  "test:a11y": "playwright test tests/ui/accessibility.spec.ts",
  "test:visual": "playwright test tests/ui/visual-regression.spec.ts",
  "test:visual:update": "playwright test tests/ui/visual-regression.spec.ts --update-snapshots"
}
```

## Phase 10 Recommendation

Use a documentation-only phase named `Phase 10: UI/UX Quality System And MVP Visual Audit` before adding UI test tooling. Deliverables:

- Maintain `.planning/ui-ux/*`.
- Maintain Codex and Cursor UI rules.
- Run a full MVP visual audit across completed modules.
- Create screenshot manifests and review findings before changing app UI.
