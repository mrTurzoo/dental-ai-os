# Component Rules

## General

- Prefer shadcn/ui primitives once initialized.
- Prefer existing local components and patterns before adding new abstractions.
- Use Server Components by default.
- Use Client Components only for state, event handlers, browser APIs, or interactive widgets.
- Read version-matched Next.js docs from `node_modules/next/dist/docs/` before framework-level changes.

## Component Choices

- Tables: use real table semantics for tabular desktop data.
- Mobile tables: use horizontal scroll or card/list transformation intentionally.
- Forms: labels, helper text, field errors, safe top-level failure messages.
- Dialogs: confirmation only when interruption is warranted.
- Badges: status and permission state, not decoration.
- Alerts: safe global notices that do not echo patient-sensitive values.

## Avoid

- Fake dashboard metrics.
- Placeholder records.
- Disabled future feature buttons that imply shipped functionality.
- Decorative cards inside cards.
- Emoji icons.
- Custom SVG icons when a maintained icon set exists.

