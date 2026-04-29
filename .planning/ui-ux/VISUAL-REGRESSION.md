# Visual Regression

Start with manual screenshot manifests and human review. Add Playwright screenshots later, only after UI test tooling is approved, before adopting cloud visual review.

## Local First

- Capture screenshots for stable, seeded demo states.
- Mask dynamic timestamps or volatile values where needed.
- Store baselines only after human review.
- Update baselines only when the visual change is intentional.

## Optional Cloud Tools

Consider Argos or Chromatic after the app has stable component stories or PR preview environments. Do not upload real patient data or PHI-like screenshots.
