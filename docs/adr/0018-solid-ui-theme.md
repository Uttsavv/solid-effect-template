# 0018. solid-ui components and shadcn tokens

Status: Accepted
Date: 2026-12-20

## Context

The default app looked unfinished: ui-sdk's `web.css` underlines every link,
the nav marked the current page only with an underline, and pages were bare
forms. We want the shadcn/ui look people expect from a modern template without
giving up ui-sdk's behaviour (focus management, ARIA, keyboard support).

[solid-ui](https://www.solid-ui.com) is the shadcn/ui port for Solid 2. It is
built on ui-sdk, so it styles the same primitives we already use, and it is
copy-and-own: components are source files in the repo, not a dependency.
Agentation (visual annotation for agents) was also considered, but it requires
React, so it does not belong in a Solid app.

## Decision

- Tokens use shadcn's names: `--background`, `--foreground`, `--card`,
  `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`,
  `--destructive`, `--success`, `--border`, `--input`, `--ring`, `--radius`,
  each with its `-foreground` pair. Tailwind utilities follow
  (`bg-background`, `text-muted-foreground`, `bg-card`). The `--ds-*` names are
  gone. ui-sdk's `--ui-*` variables are mapped onto these tokens, so ui-sdk
  components not yet ported still match.
- The default palette is solid-ui's neutral preset (style nova). Two values
  differ for accessibility: `--input` is darker than shadcn's so input edges
  reach 3:1 against the page, and `--destructive` is darker in light mode so
  text on it reaches 4.5:1. Brand and neutral hue and chroma in
  `palette.ts` drive the generated ramps; chroma 0 gives shadcn's neutral greys.
- solid-ui components live in `packages/ui/src/components` (Button, Card,
  Input) with the matching nova rules in `packages/ui/src/solid-ui.css`, scoped
  under `.style-nova` on `<body>`. `TextField` keeps ui-sdk's `Field` for the
  label, description and error wiring and takes solid-ui's classes. Port more
  from solid-ui the same way when a page needs them.
- Themes are a token-level set on `data-theme`: Auto (no attribute, follows the
  OS), Light, Dark and Darker. Darker is a near-black OLED variant that
  overrides `--background`, `--card`, `--secondary` and `--border` so surfaces
  and edges stay distinct. Add a theme by adding a `:root[data-theme="x"]`
  block in `tokens.css` and an entry in `themes` in `ThemeToggle.tsx`.
- Links carry no underline by default. Nav links show the current page with
  `aria-current="page"` (set by the router), a filled background and a heavier
  weight, so colour is never the only cue. Inline links underline on hover.
- The axe helper in e2e waits for running CSS transitions before it scans, so
  a theme switch is checked in its settled state.

## Consequences

- Pages and the lab must use the new token and utility names.
- solid-ui updates are pulled by hand: copy the component and its nova rules,
  remove comments (ADR 0002) and fix imports.
- `apps/web/src/lib/api.ts` builds the HTTP client with `Effect.runSync`.
  Solid 2 re-runs async memos during hydration with `Promise` and `fetch`
  swapped for never-settling mocks, so a client promise cached on that run
  would hang every later call and every navigation waiting on one.
