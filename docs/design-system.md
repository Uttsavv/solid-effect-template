# Customising the design system

Everything visual comes from one file, `packages/ui/src/tokens.css`. Tailwind
utilities and ui-sdk components both read it, so a change there reaches every
button, input, card and page at once, in light and dark.

## 1. Rebrand in five variables

```css
:root {
  --brand-hue: 155; /* 0–360 on the OKLCH wheel: 262 violet-blue, 155 green, 25 red, 70 amber */
  --brand-chroma: 0.14; /* colourfulness, 0 (grey) to about 0.2 */
  --neutral-hue: 155; /* tint of greys and surfaces; match the brand for a warm or cool feel */
  --neutral-chroma: 0.015; /* keep tiny: 0 is pure grey */
  --radius: 1rem; /* 0 square, 0.5rem default, 1rem pill-like */
  --density: 1; /* spacing scale for ui-sdk controls: 0.875 compact, 1.125 roomy */
}
```

Every colour is written in OKLCH with `light-dark()`, so changing the hue keeps
lightness, and therefore contrast, the same across brands and in both themes.

Try values live first: `pnpm lab`, then open **Rebrand**. It applies the knobs
to every component and copies the block to paste here. The **Colours** page
shows each token in both themes with the contrast of every pair the components
draw.

## 2. Fonts

Set `--ds-font-sans` and `--ds-font-mono`. Self-host the font files under
`apps/web/public/fonts` with `@font-face` in `styles.css`; the CSP allows
`font-src 'self'` only, so third-party font CDNs are blocked on purpose.

## 3. Individual colours

Override any `--ds-*` token (`--ds-bg`, `--ds-surface`, `--ds-muted`,
`--ds-border`, `--ds-input`, `--ds-primary`, `--ds-destructive`,
`--ds-success`, `--ds-ring`). Give both values: `light-dark(<light>, <dark>)`.
Keep text on `--ds-primary` at 4.5:1 or more, including the hover tint
(ui-sdk mixes 15% background into the primary on hover). The e2e suite runs
axe on every page in both themes and fails on a contrast miss; `pnpm test:lab`
does the same for every component.

## 4. Using tokens in markup

Tailwind classes map to the tokens: `bg-bg`, `bg-surface`, `bg-primary`,
`text-fg`, `text-muted-fg`, `text-primary-fg`, `border-border`,
`text-destructive`, `rounded-sm|md|lg`, `font-sans|mono`. Add a new token by
defining `--ds-x` in `tokens.css` and `--color-x: var(--ds-x)` under
`@theme inline` in `styles.css`.

## 5. Components

Use ui-sdk components straight from `@ui-sdk/solid/<name>` (button, input,
textarea, select, dialog, menu, tabs, toast and the rest of its catalog).
They bring keyboard support, focus management and ARIA. Variants are data
attributes: `<Button data-variant="solid">`.

To restyle one part everywhere, target its `data-slot` in `styles.css`
inside `@layer components`:

```css
@layer components {
  [data-slot="button"] {
    font-weight: 600;
  }
  [data-slot="button"][data-variant="solid"] {
    letter-spacing: 0.01em;
  }
}
```

For a one-off, add Tailwind classes on the element; utilities beat
component styles. Don't use `!important`.

`@app/ui` holds only compositions that hide real complexity, such as
`TextField` (label, description and error wired to the input) and
`ThemeToggle`. Add one only when it saves every caller real work.

## 6. Themes

Light and dark follow the OS. The toggle writes `data-theme="light|dark"` on
`<html>` and remembers it; a nonce'd boot script applies it before paint. For a
light-only product set `color-scheme: light` on `:root` in `tokens.css`.

## 7. How the cascade is wired

`styles.css` imports, in order: ui-sdk's `layer.css` (behaviour CSS in the
lowest `ui-sdk` layer), `tokens.css` (unlayered, so token values always win),
Tailwind, then ui-sdk's `web.css` inside `layer(components)` so Tailwind's
reset sits below it and utilities above it. Don't move `tokens.css` into a
layer: ui-sdk's own defaults (black primary, square corners) would then
override the brand. `e2e/design-system.spec.ts` guards this.
