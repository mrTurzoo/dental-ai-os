# Accessibility Checklist

## Required

- Every interactive control is keyboard reachable.
- Focus states are visible.
- Inputs have labels.
- Field errors are associated with fields.
- Error summaries use `role="alert"` or another announced pattern.
- Color is not the only status indicator.
- Text contrast is readable in light mode.
- Buttons and links have clear accessible names.
- Meaningful images have alt text.
- Decorative images are hidden from assistive tech.
- Touch targets are at least 44px where practical.

## Automated Gate

When later Playwright tooling is approved and available, use `@axe-core/playwright` for page-level checks. Automated checks do not replace manual keyboard and screen structure review.
