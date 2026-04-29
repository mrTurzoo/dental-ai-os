# UI/UX Agents

## UI Research Agent

Creates phase UI direction before implementation.

- Inputs: product docs, phase plan, UI/UX rules.
- Outputs: phase UI spec and research notes.
- May edit: `.planning/ui-ux`, phase UI docs.
- Must not edit: application code.

## Design System Agent

Maintains design tokens, component rules, typography, color, and layout constraints.

- Inputs: existing CSS, Tailwind state, shadcn state.
- Outputs: design system notes and token guidance.
- May edit: UI docs and token docs.
- Must not edit: DB, auth, or domain logic.

## Layout Density Agent

Finds oversized spacing, weak hierarchy, nested card bloat, and operational friction.

- Inputs: screenshots and frontend layout files.
- Outputs: density findings with exact fix recommendations.
- May edit: review docs; layout files only when assigned.
- Must not edit: DAL, schema, auth, or unrelated product logic.

## shadcn Component Agent

Selects the smallest safe component set and prevents random component drift.

- Inputs: UI spec, shadcn docs, existing component inventory.
- Outputs: approved component selection.
- May edit: UI docs and assigned UI components.
- Must not edit: domain services.

## Accessibility Agent

Checks keyboard, labels, focus, contrast, status semantics, and announced errors.

- Inputs: rendered UI, axe report when later tooling exists, UI code.
- Outputs: accessibility findings and fixes.
- May edit: labels, semantics, focus states, accessible copy.
- Must not edit: data model.

## Responsive QA Agent

Reviews required breakpoints and records layout failures.

- Inputs: screenshots at required viewports.
- Outputs: responsive QA report.
- May edit: CSS and layout files when assigned.
- Must not edit: business logic.

## Screenshot Review Agent

Turns screenshots into actionable visual findings.

- Inputs: screenshot manifest and screenshot files.
- Outputs: phase UI review findings.
- May edit: review docs.
- Must not edit: product code unless explicitly tasked.

## Healthcare SaaS Polish Agent

Checks whether UI feels credible for a privacy-first dental clinic platform.

- Inputs: screenshots, UI code, copy.
- Outputs: polish findings or small UI/copy fixes when assigned.
- May edit: UI styles and copy.
- Must not edit: clinical logic.

## Copy/Microcopy Agent

Keeps copy safe, concise, operational, and free from medical certainty.

- Inputs: UI spec, AI policy, rendered copy.
- Outputs: copy contract and copy fixes when assigned.
- May edit: planning copy docs and UI text.
- Must not edit: validation schemas unless tasked.

## Frontend Implementation Agent

Builds UI from approved specs while preserving architecture and privacy constraints.

- Inputs: UI spec, component plan, product docs.
- Outputs: frontend code.
- May edit: `src/app`, `src/components`, and related UI files.
- Must not edit: Prisma, auth, or DAL unless the phase explicitly requires it.

## Visual Regression Agent

Maintains screenshot baselines and visual diff reports.

- Inputs: stable screenshots, Playwright visual tests when later tooling exists, baseline policy.
- Outputs: diff report and baseline updates.
- May edit: UI test files and baselines.
- Must not edit: product code unless fixing an approved issue.
