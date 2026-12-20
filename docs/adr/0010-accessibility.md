# 0010. Accessibility

Status: Accepted, amended by [0014](0014-review-hardening.md)
Date: 2026-12-20

## Decision

- Target WCAG 2.2 AA.
- Interactive components come from ui-sdk, which owns keyboard support,
  focus management, ARIA and screen-reader announcements. Before building a
  custom widget, check ui-sdk's catalog and its skill
  (`node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`); new widgets are
  composed from its behaviours, not from bare `div`s.
- Forms use `TextField` (label, description and error wired to the input
  with `aria-describedby`); errors are announced with `role="alert"`.
- Forms submit with `method="post"`, move focus to the first invalid field,
  disable the submit button while busy and announce failures.
- The router marks the current nav link with `aria-current="page"`; after
  each client navigation focus moves to `main`, and each route sets its own
  `<title>` with `@solidjs/meta`.
- Interactive targets are at least 24 by 24 px (WCAG 2.2 target size).
- The layout has a skip link, landmarks (`header`, `nav`, `main`), a visible
  focus ring from tokens, `lang` on `<html>`, and honours
  `prefers-reduced-motion` and `prefers-color-scheme`.
- Biome's recommended a11y rules run in CI.
- Every Playwright page test runs axe (`expectAccessible(page)`) for WCAG 2.x
  A and AA rules and fails on any violation.

## Consequences

axe catches roughly a third of real issues. Keyboard-only and screen-reader
passes on new flows are still part of review.
