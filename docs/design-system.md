# Customising the design system

Everything visual comes from one file, `packages/ui/src/tokens.css`. It uses
shadcn/ui's token names, and Tailwind utilities, solid-ui components and ui-sdk
components all read it, so a change there reaches every
button, input, card and page at once, in light and dark.

## 1. Rebrand in five variables

```css
:root {
  --brand-hue: 155; /* 0–360 on the OKLCH wheel: 262 violet-blue, 155 green, 25 red, 70 amber */
  --brand-chroma: 0.14; /* colourfulness, 0 (the default, shadcn neutral) to about 0.2 */
  --neutral-hue: 155; /* tint of greys and surfaces; match the brand for a warm or cool feel */
  --neutral-chroma: 0.015; /* keep tiny: 0 is pure grey */
  --radius: 1rem; /* 0 square, 0.625rem default, 1rem pill-like */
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

Set `--font-sans-stack` and `--font-mono-stack`. Self-host the font files under
`apps/web/public/fonts` with `@font-face` in `styles.css`; the CSP allows
`font-src 'self'` only, so third-party font CDNs are blocked on purpose.

## 3. Individual colours

Override any token (`--background`, `--foreground`, `--card`, `--popover`,
`--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`,
`--success`, `--border`, `--input`, `--ring`, and their `-foreground` pairs).
Give both values: `light-dark(<light>, <dark>)`. Keep text on `--primary` at
4.5:1 or more, including the hover tint (solid-ui buttons drop to 80% on
hover). The e2e suite runs
axe on every page in both themes and fails on a contrast miss; `pnpm test:lab`
does the same for every component.

## 4. Using tokens in markup

Tailwind classes map to the tokens with shadcn's names: `bg-background`,
`bg-card`, `bg-muted`, `bg-primary`, `text-foreground`,
`text-muted-foreground`, `text-primary-foreground`, `border-border`,
`ring-ring`, `text-destructive`, `rounded-sm|md|lg|xl`, `font-sans|mono`. Add a
new token by defining `--x` in `tokens.css` and `--color-x: var(--x)` under
`@theme inline` in `styles.css`.

## 5. Components

Start with the solid-ui components in `@app/ui`: `Button` (`variant`:
default, outline, secondary, ghost, destructive, link; `size`: xs, sm,
default, lg, icon), `buttonVariants` for links that look like buttons, `Card`
with its parts, `Input` and `TextField`. They are copied from
[solid-ui](https://www.solid-ui.com) (style nova) and styled by
`packages/ui/src/solid-ui.css`, scoped under `.style-nova` on `<body>`. Port
more the same way: copy the component and its nova rules, drop comments and
point imports at `../lib/cn.ts`. See ADR 0018.

ui-sdk components from `@ui-sdk/solid/<name>` still work for anything not
ported yet; `web.css` styles them from the same tokens. To restyle one part
everywhere, target its `data-slot` in `styles.css` inside `@layer components`.
For a one-off, add Tailwind classes on the element. Don't use `!important`.

Links have no underline by default. Underline inline links on hover with
`underline-offset-4 hover:underline`. Nav links mark the current page with the
router's `aria-current="page"`, a filled background and a heavier weight.

## 6. Themes

Auto follows the OS. The toggle offers Light, Dark and Darker (near-black for
OLED screens), writes `data-theme` on `<html>` and remembers it; a nonce'd boot
script applies it before paint. Each theme is a `:root[data-theme="x"]` block
in `tokens.css`. To add one, add a block and an entry in `themes` in
`ThemeToggle.tsx`; the `dark:` variant covers `dark` and `darker`. For a
light-only product set `color-scheme: light` on `:root`.

## 7. How the cascade is wired

`styles.css` imports, in order: ui-sdk's `layer.css` (behaviour CSS in the
lowest `ui-sdk` layer), `tokens.css` (unlayered, so token values always win),
Tailwind, ui-sdk's `web.css` inside `layer(components)` so Tailwind's
reset sits below it and utilities above it, then `solid-ui.css` unlayered so
solid-ui's rules win over ui-sdk's defaults. Don't move `tokens.css` into a
layer: ui-sdk's own defaults (black primary, square corners) would then
override the brand. `e2e/design-system.spec.ts` guards this.

## 8. Motion and loading states

Motion tokens live in `packages/ui/src/motion.css`. Durations are CSS
variables: `--duration-press` (160ms), `--duration-fast` (150ms, popups),
`--duration-base` (200ms), `--duration-slow` (250ms, dialogs and toasts) and
`--duration-exit` (120ms, popups leaving). Easings are Tailwind theme values, so
`ease-out`, `ease-in-out` and `ease-drawer` utilities use the strong curves:
`duration-(--duration-fast) ease-out`.

ui-sdk popovers, menus, selects, comboboxes, tooltips and hover cards scale
from their trigger (`--transform-origin`) and fade; dialogs scale and fade from
the centre; backdrops fade; accordion and collapsible panels animate their
height; toasts slide in from their edge. All of it keys off ui-sdk's
`data-starting-style` and `data-ending-style`, so exits finish before unmount.
Sheets (`data-presentation="sheet"`) keep ui-sdk's own motion. Buttons scale to
0.97 while pressed.

Rules: use `ease-out` for anything entering or leaving and never `ease-in`;
keep UI motion under 300ms; animate `transform` and `opacity` only (accordion
height is the exception); start from `scale(0.96–0.97)`, never 0; don't
animate things done with a keyboard shortcut or hundreds of times a day.

Under `prefers-reduced-motion: reduce` the scale and slide tokens
(`--motion-*`) become 1 and 0, so popups, dialogs and toasts only fade, panels
open at once, and loops stop. New motion should read these tokens, or add its
own `motion-reduce:` variant.

For loading, use `Skeleton` and `Shimmer` from `@app/ui`. A `Skeleton` is an
`aria-hidden` block: size it like the content it stands in for, putting each
text bar inside a box of the line's full height (`flex h-5 items-center`), and
wrap the group in `role="status"` with a visually hidden "Loading…". The notes
list fallback is the reference. `Shimmer` sweeps a highlight across text for a
pending label such as "Saving…"; its resting colour is `text-muted-foreground`,
so contrast holds at every frame. Colours come from `--skeleton` and
`--skeleton-highlight` in `tokens.css`. See ADR 0021.

## 9. Tables

Use `Table` and its parts (`TableHeader`, `TableBody`, `TableFooter`,
`TableRow`, `TableHead`, `TableCell`, `TableCaption`) from `@app/ui`, copied
from solid-ui. The component enforces what it can:

- `numeric` on a `TableCell` aligns it to the end in tabular figures; give the
  matching `TableHead` `align="end"`. Text stays start-aligned.
- `TableHead` defaults to `scope="col"`; pass `scope="row"` for a cell that
  names its row.
- `density`: `condensed` 40px, `regular` 48px (default), `relaxed` 56px rows.
  On touch screens rows and headers are at least 44px.
- `striped` for wide tables, `stickyHeader` with a `max-h-*` in
  `containerClass` for long ones.

Always add a `TableCaption` (use `class="sr-only"` to hide it): axe in
`pnpm test:lab` checks the lab's Table story in light and dark.
