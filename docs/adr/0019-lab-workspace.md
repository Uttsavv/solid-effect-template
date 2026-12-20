# 0019. Lab as design-system docs

Status: Accepted
Date: 2026-12-20

## Context

The first lab (ADR 0015) worked but read as a plain list of cards: uppercase
eyebrow labels, a bordered card around every specimen, groups that did not
match how design systems are usually documented, and no way to see a story at
a phone or tablet width.

## Decision

- The lab is organised like design-system documentation. The folder a page
  lives in is its section: `src/foundations`, `src/components` (grouped as
  Inputs, Actions, Navigation, Overlays, Feedback and Data display),
  `src/patterns` and `src/tools`. A page is
  `{ title, view, group?, order?, summary? }`; there is no registry.
- Foundation and pattern pages lead with a one-line summary, show the tokens
  in use and end with Do and Don't guidance from `src/Doc.tsx`.
- The shell is a sidebar (filter with a `/` shortcut, folded behind a button
  on phones), a toolbar with canvas width and background (both persisted),
  direction and theme, and a canvas. Each page names its source file.
- The lab body carries `style-nova`, like the web app, so solid-ui components
  render exactly as they do in the product.
- `data-theme` selectors in `tokens.css` are not tied to `:root`, so any
  element can preview a theme.

## Consequences

- A new page is one file in the right folder and is axe-checked in light and
  dark automatically.
- We considered an in-page annotation mode modelled on agentation and left it
  out to keep the template small.
