# shadcn Governance

shadcn/ui is the preferred component workflow for Dental AI OS once initialized. Treat it as a controlled acquisition path, not a grab bag of decorative blocks.

## Acquisition Gate

Before adding a component:

- Confirm the phase UI spec needs it.
- Check whether a local component or existing shadcn component already covers the workflow.
- Prefer the smallest component set that supports the screen.
- Use the shadcn CLI for component discovery and installation when tooling is ready.
- Record the chosen components in the phase UI spec.

Recommended command shape:

```bash
npx shadcn@latest view button card dialog table form
npx shadcn@latest docs table
npx shadcn@latest add button card dialog table form input select textarea badge alert
```

## Approved Patterns

- `table`: tabular operational data on desktop.
- `form`, `input`, `select`, `textarea`: structured staff workflows.
- `dialog`: confirmations, not routine navigation.
- `badge`: status, role, and review state.
- `alert`: safe notices that do not echo patient-sensitive values.
- `button`: clear actions with icon support where available.

## Avoid

- Marketing blocks for app workflows.
- Random third-party registries.
- Decorative cards used only to fill space.
- Components that imply unavailable features.
- Components that hide RBAC or audit requirements behind presentation state.

## Review Requirements

Every shadcn addition must preserve:

- Clinic-scoped data flow.
- RBAC-aware visibility.
- Keyboard access and visible focus states.
- Light healthcare SaaS visual fit.
- Tailwind 4 token compatibility.
