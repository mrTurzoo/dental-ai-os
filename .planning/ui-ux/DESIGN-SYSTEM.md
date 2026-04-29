# Design System

## Current Baseline

- Framework: Next.js App Router
- Styling: Tailwind CSS 4
- UI direction: shadcn/ui components and patterns
- Current state: verify `components.json` before assuming shadcn is initialized
- Default product mode: light healthcare SaaS

## Token Guidance

Use Tailwind 4 CSS-first theme variables when introducing shared tokens. Keep tokens small until the product needs more.

Recommended roles:

- Background: app shell and page background
- Surface: panels, tables, forms
- Border: subtle structure and separation
- Text: primary, secondary, muted
- Accent: active states, primary actions, focus rings
- Destructive: archive, cancel, void, permission-safe destructive actions

## Typography

- Use the app's existing font stack unless product docs approve a change.
- Reserve display-sized type for true page headers only.
- Use compact headings in panels, tables, and forms.
- Do not scale font size with viewport width.
- Keep letter spacing at `0` unless matching an existing local pattern.

