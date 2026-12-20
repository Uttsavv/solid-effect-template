# 0006. Design system

Status: Accepted
Date: 2026-12-20

## Decision

- `packages/ui/src/tokens.css` is the one place to rebrand. Change
  `--brand-hue`, `--brand-chroma`, `--neutral-hue`, `--radius`, `--density`
  and the font stacks; every colour is derived in OKLCH with `light-dark()`.
- Tokens feed both Tailwind (`@theme inline` exposes `bg-primary`,
  `text-muted-fg`, `rounded-md` and so on) and ui-sdk (`--ui-*` variables), so
  utility classes and components always agree.
- Dark mode follows the OS, overridable with `data-theme` on `<html>`; a tiny
  nonce'd boot script applies the stored choice before paint.
- Components come straight from `@ui-sdk/solid`. `@app/ui` only adds
  compositions that hide real complexity (`TextField`, `ThemeToggle`). Thin
  re-exports or style-only wrappers fail the deletion test and are not added.
- Cascade layers fix the order: `ui-sdk`, `tokens`, `base`, `components`
  (ui-sdk's `web.css`), `utilities`. A utility class always wins.
