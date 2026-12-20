# 0019. Lab workspace layout and in-page annotations

Status: Accepted
Date: 2026-12-20

## Context

The first lab (ADR 0015) worked but read as a plain list of cards: uppercase
eyebrow labels, a bordered card around every specimen, and no way to see a
story at a phone or tablet width. We redesigned it as a workspace, following
the taste-skill guidance for tools: open on the work, keep frequent controls
visible, name the editable part, and drop decoration (eyebrows, uppercase
labels, badges, glow).

We also wanted the feedback loop of agentation: click an element, leave a
note, and hand an agent a selector it can grep for. Agentation itself is a
React component under the PolyForm Shield licence, so it cannot run in a
Solid 2 app and we do not copy its code. We rebuilt the idea in about 300
lines of Solid instead.

## Decision

- The lab is organised like design-system documentation. The folder a page
  lives in is its section: `src/foundations` (colour, typography, spacing,
  radius, elevation, motion, themes), `src/components` (grouped as Inputs,
  Actions, Navigation, Overlays, Feedback and Data display), `src/patterns`
  (forms, empty states, loading states) and `src/tools` (Rebrand). A page is
  `{ title, view, group?, order?, summary? }`; there is no registry.
- Foundation and pattern pages lead with a one-line summary, show the tokens
  in use and end with Do and Don't guidance, using the helpers in
  `src/Doc.tsx`.
- The lab body carries `style-nova`, like the web app, so solid-ui
  components render exactly as they do in the product.
- `data-theme` selectors in `tokens.css` are not tied to `:root`, so any
  element can preview a theme. The Themes page uses this.
- The shell is a sidebar (filter with a `/` shortcut, groups in sentence
  case, a dot on stories that have notes), a sticky toolbar, and a canvas.
- The toolbar holds the canvas width (Fill, Tablet 768, Phone 390), the canvas
  background (Plain, Grid), Annotate, direction and theme. Width and
  background persist in `localStorage` under `lab:canvas`.
- Each story header shows its group and its source path, so the file to edit
  is named on screen. A specimen is a sentence-case heading over a quiet
  surface, not a labelled card.
- Annotate mode lives in `apps/lab/src/annotate`. While it is on, clicks and
  presses on the page are captured instead of reaching the component, the
  hovered element is outlined with its role and name, and a click opens a
  note form. Notes are numbered pins on the page and a list in a side panel,
  stored in `localStorage` under `lab:notes`. "Copy for agent" copies
  Markdown grouped by story with the source path, an element description and
  a CSS selector rooted at `[data-lab-canvas]`. Esc leaves the mode.
- Annotate mode is covered by the same axe checks as the stories, with the
  note form and the panel open, in light and dark.

## Consequences

- Feedback on a component reaches an agent with a file path and a selector,
  without screenshots or a browser extension.
- Notes are per browser. There is no server sync like agentation's MCP
  server; add one only if several people need to share notes.
- Selectors use `data-slot` and `:nth-of-type`, so they go stale when a story
  is reordered. Pins whose element no longer resolves are hidden, and their
  note stays in the panel.
