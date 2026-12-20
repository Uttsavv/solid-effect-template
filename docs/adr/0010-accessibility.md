# 0010. Accessibility

Status: Accepted
Date: 2026-12-20

## Decision

Target WCAG 2.2 AA, enforced by these defaults rather than by review alone:

- Interactive behaviour (keyboard, focus, ARIA, announcements) comes from
  ui-sdk. New widgets compose its behaviours, never bare `div`s.
- Forms use `TextField`, which wires label, description and error with
  `aria-describedby`. Errors use `role="alert"`; submit moves focus to the
  first invalid field and disables the button while busy. Field rules show
  before submit.
- After a client navigation focus moves to `main`; each route sets its own
  `<title>`. The layout has a skip link and landmarks.
- Deleting a list item moves focus to the next item or the list heading; adds
  and deletes are announced in a polite status region.
- Input borders and the focus ring reach 3:1 in every theme.
- `expectAccessible(page)` runs axe (WCAG 2.x A and AA) on every page in
  every theme, including forms showing errors, and fails on any violation.
  The lab does the same for every component (ADR 0015).

## Consequences

axe catches roughly a third of real issues. Keyboard-only and screen-reader
passes on new flows are still part of review.
