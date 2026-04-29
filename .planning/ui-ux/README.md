# Dental AI OS UI/UX Agent System

This folder is the source of truth for UI/UX planning, review, and verification in Dental AI OS.

Use it before changing frontend code, during implementation, and after browser review. The system is designed to stay compatible with GSD, Codex, Cursor, and optional Claude Code skills.

Core rule: UI work must preserve healthcare privacy, clinic tenancy, RBAC, auditability, and draft-only AI behavior.

## Document Map

- `UI-UX-PRINCIPLES.md`: product-level visual and workflow principles.
- `DESIGN-SYSTEM.md`: Tailwind 4 token guidance, typography, spacing, and current design baseline.
- `COMPONENT-RULES.md`: general component usage rules.
- `SHADCN-GOVERNANCE.md`: shadcn acquisition, review, and component drift controls.
- `LAYOUT-DENSITY-RULES.md`: density, spacing, and anti-card-bloat constraints.
- `ACCESSIBILITY-CHECKLIST.md`: manual and automated accessibility expectations.
- `RESPONSIVE-QA.md`: required breakpoints and responsive review criteria.
- `SCREENSHOT-REVIEW.md`: screenshot review rubric and finding format.
- `VISUAL-REGRESSION.md`: local-first visual baseline rules and optional cloud review guidance.
- `HEALTHCARE-SAAS-POLISH.md`: final premium healthcare SaaS fit checks.
- `COPY-MICROCOPY.md`: clinic-safe product and AI wording rules.
- `AGENTS.md`: UI agent roles, boundaries, inputs, and outputs.
- `WORKFLOW.md`: how the UI/UX system fits into GSD phases.
- `ISSUE-LOG.md`: cross-phase UI findings and fix status.
- `PHASE-UI-SPEC-TEMPLATE.md`: per-phase UI planning template.
- `PHASE-UI-REVIEW-TEMPLATE.md`: per-phase UI review template.
- `PHASE-SCREENSHOT-MANIFEST.md`: per-phase screenshot evidence template.

## Required Flow

1. Confirm product docs authorize the UI behavior.
2. Create or update the phase UI spec.
3. Select components and layout rules.
4. Implement the frontend.
5. Capture screenshots across required breakpoints.
6. Run accessibility and responsive checks when tooling is available.
7. Record findings in a UI review.
8. Fix high and medium findings before phase verification.

## Definition Of Done

A UI phase is done only when the UI spec, screenshot manifest, UI review, accessibility notes, responsive notes, visual regression notes, and UAT notes are linked from phase verification. High and medium UI findings must be fixed or explicitly accepted with a reason.
