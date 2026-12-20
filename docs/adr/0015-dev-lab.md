# 0015. Development lab

Status: Accepted
Date: 2026-12-20

## Context

We want one place to browse components and tokens in every theme, try a
rebrand, catch contrast misses before they reach a page, and hand component
feedback to an agent. Storybook and Histoire do not support Solid 2 yet and
would bring a second build pipeline. The web app must not grow dev-only routes
either: they would sit next to production code, under the CSP, and inside the
feature boundaries of ADR 0012. Agentation, the click-to-annotate tool for
agents, is React under the PolyForm Shield licence, so we rebuilt the idea in
Solid without its code.

## Decision

- `apps/lab` is a separate, client-only Solid 2 app on Vite (port 5180). It
  imports `@app/ui` and `@ui-sdk/solid` exactly as `apps/web` does and carries
  `style-nova` on its body, so it shows what the product gets.
- It is never built. Its `vite.config.ts` throws on `vite build`, it has no
  `build` or `dev` script, and no Dockerfile copies it. Run it with `pnpm lab`.
- It reads like design-system docs. The folder a page lives in is its section:
  `src/theme` (the theme builder and sample-app showcase, the start page),
  `src/foundations`, `src/components` (grouped as Inputs, Actions, Navigation,
  Overlays, Feedback and Data display) and `src/patterns`. A page is a default
  export `{ title, view, group?, order?, summary?, layout? }` picked up by
  `import.meta.glob`; there is no registry. Foundation and pattern pages end
  with Do and Don't guidance using `src/Doc.tsx`.
- Foundation pages read `tokens.css` and `styles.css` as text and resolve every
  colour in each theme, with a contrast table for the pairs components draw.
  `data-theme` selectors are not tied to `:root`, so any element can preview a
  theme.
- The shell is a sidebar with a `/` filter, a toolbar (canvas width Fill,
  Tablet 768 or Phone 390; Plain or Grid background; Annotate; direction;
  theme) and a canvas. Each page header names its source file.
- Annotate mode (`src/annotate`) captures clicks on the canvas, outlines the
  hovered element with its role and name, and opens a note form. Notes are
  numbered pins and a side-panel list. "Copy for agent" copies Markdown grouped
  by page with the source path, an element description and a CSS selector
  rooted at `[data-lab-canvas]`. Esc leaves the mode.
- Settings persist in `localStorage` under `lab:canvas`, `lab:theme` and
  `lab:notes`.
- `pnpm test:lab` runs Playwright and axe over every page in light and dark,
  the main overlays while open, and annotate mode with its form and panel
  open. CI runs it in its own `lab` job, so a new page is covered
  automatically and a token change that breaks contrast fails the PR.

## Consequences

- Adding a component example is one file, and it is axe-checked for free.
- Notes are per browser; add server sync only if several people need to share
  them. Selectors use `data-slot` and `:nth-of-type`, so they go stale when a
  page is reordered; pins that no longer resolve are hidden and their note
  stays in the panel.
- Revisit if Storybook ships first-class Solid 2 support and the team wants
  its addons.
