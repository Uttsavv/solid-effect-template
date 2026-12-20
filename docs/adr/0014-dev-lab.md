# 0014. Development lab for components and tokens

Status: Accepted
Date: 2026-12-20

## Context

We want one place to browse the ui-sdk components and the design tokens in
both themes, try a rebrand, and catch contrast misses before they reach a page.
Storybook and Histoire do not support Solid 2 yet, and adding either would
bring a second build pipeline and its dependency tree into the template. The
web app must not grow dev-only routes either: they would sit next to
production code, under the CSP, and inside the feature boundaries of ADR 0012.

## Decision

- `apps/lab` is a separate, client-only Solid 2 app on Vite (port 5180). It
  imports `@app/ui` and `@ui-sdk/solid` exactly as `apps/web` does, so it
  shows what the product gets.
- It is never built. Its `vite.config.ts` throws on `vite build`, it has no
  `build` or `dev` script (so `pnpm build` and `pnpm dev` skip it), and no
  Dockerfile copies it. Run it with `pnpm lab`.
- A story is a file in `apps/lab/src/stories` (or `src/tokens`) whose default
  export is `{ group, title, view }`. The catalogue picks files up with
  `import.meta.glob`; there is no registry to edit.
- Token pages read `packages/ui/src/tokens.css` and `styles.css` as text and
  resolve every `--ds-*` colour in light and dark side by side, with a contrast
  table for the pairs the components actually draw, including ui-sdk's hover
  and tinted variants. The Rebrand page sets the brand knobs on `:root` live.
- `pnpm test:lab` runs Playwright and axe over every story in light and dark,
  and over the main overlays while open. A new story is covered automatically.

## Consequences

- Adding a component example is one file, and it is axe-checked for free.
- The lab is not in CI yet; run `pnpm test:lab` when changing tokens or adding
  stories. Wiring it into `.github/workflows/ci.yml` is a follow-up.
- Revisit if Storybook ships first-class Solid 2 support and the team wants
  its addons (docs pages, visual regression services).
