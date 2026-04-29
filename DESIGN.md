# Design

## Design System Overview

Dental AI OS uses a light, task-first dashboard system for a privacy-first dental clinic operations product. The design register is product UI, not marketing or brand expression. The interface should feel calm, clinical, precise, premium, and trustworthy.

Physical scene: a receptionist, hygienist, or clinic owner is using the product during clinic hours on a bright workstation or tablet while balancing patient flow, scheduling, treatment context, and privacy-sensitive records. This scene calls for a light interface, strong contrast, restrained color, stable layouts, and very clear state.

## Color Palette

Use OKLCH tokens for future Tailwind and CSS variables. Keep the palette restrained: tinted neutrals should carry most of the surface, with one primary clinical accent and a small semantic state vocabulary. Accent color is for primary actions, current selection, focus, and meaningful statuses only.

```css
:root {
  --background: oklch(0.985 0.006 180);
  --foreground: oklch(0.215 0.018 235);
  --surface: oklch(0.998 0.004 180);
  --surface-muted: oklch(0.962 0.009 190);
  --surface-subtle: oklch(0.936 0.012 205);
  --border: oklch(0.872 0.014 210);
  --border-strong: oklch(0.744 0.021 215);
  --muted: oklch(0.482 0.026 230);
  --muted-strong: oklch(0.356 0.026 230);
  --primary: oklch(0.505 0.112 170);
  --primary-foreground: oklch(0.985 0.006 180);
  --primary-subtle: oklch(0.938 0.043 170);
  --info: oklch(0.536 0.104 220);
  --info-subtle: oklch(0.938 0.035 220);
  --success: oklch(0.528 0.118 150);
  --success-subtle: oklch(0.936 0.044 150);
  --warning: oklch(0.642 0.126 75);
  --warning-subtle: oklch(0.948 0.052 78);
  --danger: oklch(0.548 0.151 25);
  --danger-subtle: oklch(0.944 0.046 25);
  --focus: oklch(0.695 0.116 175);
}
```

Do not use pure black or pure white. Avoid purple AI gradients, decorative gradients, glassmorphism, and saturated inactive states. Avoid side-stripe borders as card accents.

## Typography

Use a single high-quality product sans: Geist, Inter, or a system UI stack. Keep text sizing fixed with rem values and Tailwind text utilities. Do not use fluid viewport-scaled type for product screens.

Recommended scale:

- Page title: `text-2xl` or `text-[28px]`, `font-semibold`, tight but readable leading.
- Section title: `text-lg`, `font-semibold`.
- Body: `text-sm`, `leading-6`.
- Table and form labels: `text-xs` or `text-sm`, `font-medium` or `font-semibold`.
- Metadata: `text-xs`, only when contrast remains AA.

Avoid display fonts, gradient text, negative letter spacing, and heavy all-caps treatment. Use uppercase labels sparingly for short metadata headings only.

## Layout

Use a professional app shell with predictable navigation, dense content bands, and stable grids. Most product screens should use `max-w-7xl`, responsive horizontal padding, and vertical rhythm between 16px and 24px.

Preferred patterns:

- App shell with clear module navigation and current clinic context.
- Tables for directory and audit surfaces on desktop.
- Compact stacked record cards on mobile.
- Inline filters above result tables.
- Split detail views when a workflow has summary plus actions.
- Forms grouped by domain, with clear save and validation placement.

Cards are for repeated records, panels, and genuinely framed tools. Do not nest cards. Do not use oversized hero sections. Header areas should be compact page headers, not marketing heroes.

## Components

Use shadcn/ui patterns and Tailwind utility classes as the default implementation vocabulary. Components should have consistent radius, border, spacing, focus, disabled, loading, and error states.

Recommended component direction:

- Buttons: 8px radius, compact heights, primary in clinical green, secondary as bordered neutral, destructive in danger.
- Inputs and selects: clear labels, 8px to 12px radius, strong borders, visible focus rings.
- Tables: sticky or clear headers when useful, zebra only when density requires it, strong row hover, no low-contrast text.
- Badges: semantic state plus text, never color-only.
- Notices: inline and contextual before modal use.
- Empty states: specific next action, no vague illustrations or filler copy.
- AI drafts: provenance, draft status, review actions, and explicit human approval state.

Use lucide icons where icons are helpful, especially for actions and navigation. Icon-only buttons require accessible labels and tooltips.

## Motion

Motion should communicate state, never decoration. Use 150ms to 250ms transitions for hover, focus, disclosure, and inline feedback. Ease out with non-bouncy timing.

Avoid animated gradients, page-load choreography, decorative motion, and transitions that move layout around while staff are trying to complete a task.

## Copy Guidelines

Write with clinical precision and operational confidence. Prefer concrete nouns and verbs: "Approve draft", "Archive patient", "Reschedule appointment", "View audit event", "Payment pending".

Avoid hype, vague SaaS copy, medical certainty, and language that suggests AI autonomy. AI content should be labeled as draft-only and human-reviewed. Development and demo surfaces must never imply real patient data.

## Accessibility

Meet WCAG 2.2 AA. Every control needs a visible focus state, accessible name, adequate target size, and clear error path. Statuses must combine text with color. Tables need captions or equivalent context. Forms need associated labels and server validation feedback.

Design for staff who may use the product in bright offices, on shared workstations, or on tablets during active clinic workflows. Preserve contrast and layout stability across desktop, tablet, and mobile.
