# 0006. Design system

Status: Accepted
Date: 2026-12-20

## Decision

- Rebrand in `packages/ui/src/palette.ts` (hue and chroma, generated into OKLCH
  ramps by `pnpm palette`) and `tokens.css` (roles, `--radius`, `--density`,
  font stacks). See the colour rules in `docs/design-system.md`.
- Tokens feed both Tailwind (`@theme inline` exposes `bg-primary`,
  `text-muted-fg`, `rounded-md` and so on) and ui-sdk (`--ui-*` variables), so
  utility classes and components always agree.
- Dark mode follows the OS, overridable with `data-theme` on `<html>`; a tiny
  nonce'd boot script applies the stored choice before paint.
- Components come straight from `@ui-sdk/solid`. `@app/ui` only adds
  compositions that hide real complexity (`TextField`, `ThemeToggle`). Thin
  re-exports or style-only wrappers fail the deletion test and are not added.
- Cascade order: ui-sdk's behaviour layer, then `base`, `components`
  (ui-sdk's `web.css`, nested as `components.ui-sdk` per ui-sdk's Tailwind
  guidance), `utilities`. `tokens.css` is unlayered so the brand values beat
  ui-sdk's own `:root` defaults and the `data-theme` switch beats its
  `color-scheme`. A utility class still wins over component styles.
- How-to for rebranding lives in `docs/design-system.md`.
