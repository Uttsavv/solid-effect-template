# Customising the design system

Colour comes in two tiers. `packages/ui/src/palette.ts` holds the brand and
neutral hue and chroma, and `pnpm palette` turns them into OKLCH ramps in
`packages/ui/src/palette.css`. `packages/ui/src/tokens.css` maps those ramp
steps to roles with shadcn/ui's names (`--background`, `--primary`, ...).
Tailwind utilities, solid-ui and ui-sdk components read only the roles, so a
change reaches every button, input, card and page at once, in Light, Dark and
Darker.

## 1. Rebrand

```ts
export const palette: PaletteConfig = {
  neutral: { hue: 155, chroma: 0.015 },
  brand: { hue: 155, chroma: 0.14 },
  danger: { hue: 27, chroma: 0.22 },
  success: { hue: 150, chroma: 0.15 },
}
```

Hue is 0 to 360 on the OKLCH wheel (262 violet-blue, 155 green, 25 red, 70
amber). Chroma 0 is shadcn's neutral grey; keep the neutral below about 0.02.
Then run `pnpm palette`. Shape lives in `tokens.css`: `--radius` (0 square,
0.625rem default, 1rem pill-like), `--density` (0.875 compact, 1.125 roomy) and
`--shadow-strength` (0 flat, 1 default, 2 deep). Tailwind's `shadow-*`
utilities read the `--elevation-*` tokens, so one number scales every shadow.

Try values live first: `pnpm lab` opens on the **Theme builder**. Pick a
preset or move the knobs (brand and neutral hue and chroma, radius, border
and shadow strength, font, density) and a sample app (dashboard, data table, settings,
overlays, empty and error states, sign-in) updates as you go, in Light, Dark
or Darker. It regenerates the ramps with the same code as `pnpm palette`, and
**Copy** gives the `palette.ts` config and the CSS for `tokens.css`. The
**Colour** page measures contrast.

## Colour rules

Each rule is enforced; the check that fails is in brackets.

- Components use role tokens only: no hex, `rgb()`, `oklch()` or other
  colour functions, no Tailwind palette classes (`bg-red-500`, `text-white`,
  `bg-black/10`) and no ramp steps (`var(--brand-850)`). Tailwind's default
  palette is switched off, so those classes do not exist. [`pnpm check:colors`]
- Roles in `tokens.css` point at ramp steps; they never hold a raw colour, and
  a step that is not on the ramp is an error. [`pnpm check:colors`]
- `palette.css` contains only steps a role uses, so every step has a role, and
  it must match `palette.ts`. [`pnpm check:colors`, `pnpm test:lab`]
- Ramp steps share one lightness table across hues, so swapping the hue keeps
  contrast. Out-of-gamut chroma is clamped by culori, never by hand.
- Each pair components draw reaches WCAG AA (4.5:1 text, 3:1 edges and focus)
  in Light, Dark and Darker, measured in the browser on the Colour page.
  [`pnpm test:lab`, axe in `pnpm test:e2e`]. Fix a failing pair by pointing the
  role at a lighter or darker step, not by changing the hue.
- One primary (filled) action per view. [`expectAccessible` in web e2e]
- Colour never carries meaning alone: errors pair `text-destructive` with a
  message, status with text or an icon, and a link in running text that is
  coloured differently from the text around it is also underlined.
  [axe `link-in-text-block`]

To add a role, define `--x` in `tokens.css` pointing at a step, add
`--color-x: var(--x)` under `@theme inline` in `styles.css`, and run
`pnpm palette` if it uses a new step. To add a step, add its lightness to
`lightness` in `palette.ts`.

## Responsive rules

- Mobile first: write the phone layout, then add `sm:` (40rem), `md:` (48rem),
  `lg:` (64rem) or `xl:` (80rem) where the content needs it. There is no
  `2xl`. Prefer `flex-wrap`, `grid` with `auto-fit` and container queries
  (`@container`, `@md:`) over new breakpoints.
- Style by input, not width: `pointer-coarse:` and `pointer-fine:` for touch
  versus mouse. Tailwind's `hover:` only applies where the device can hover.
- Nothing is hover-only. A control revealed with `group-hover:opacity-100` (or
  `hover:block`, `hover:visible` ...) needs the same reveal for
  `focus-visible:` or `focus-within:` on the same line, and must stay
  reachable on touch. [`pnpm check:colors`]
- Touch targets are at least 44 by 44px on coarse pointers (`--touch-target`).
  `responsive.css` raises buttons, inputs, tabs, menu items, segmented
  controls and the labels around checkboxes, radios and switches. Wrap small
  controls in a `label`. [lab and web `responsive.spec.ts` probe the real hit
area at phone size]
- No sideways scrolling at 320px. Wide tables sit in `overflow-x-auto`.
  [`responsive.spec.ts`]
- Safe areas: the viewport uses `viewport-fit=cover`, so edge-to-edge chrome
  pads with `px-safe-4`, `pt-safe-0`, `pb-safe-10` (the larger of the spacing
  step and `env(safe-area-inset-*)`).

## 2. Fonts

Set `--font-sans-stack` and `--font-mono-stack`. Self-host the font files under
`apps/web/public/fonts` with `@font-face` in `styles.css`; the CSP allows
`font-src 'self'` only, so third-party font CDNs are blocked on purpose.

## 3. Individual colours

Point any role (`--background`, `--foreground`, `--card`, `--primary`,
`--secondary`, `--muted-foreground`, `--destructive`, `--success`, `--border`,
`--input`, `--ring`, `--overlay`) at another ramp step. Give both values:
`light-dark(var(--neutral-0), var(--neutral-900))`. Keep text on `--primary` at
4.5:1 or more, including the hover tint (solid-ui buttons drop to 80% on
hover). The e2e suite runs
axe on every page in Light, Dark and Darker and fails on a contrast miss; `pnpm test:lab`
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
[solid-ui](https://www.solid-ui.com) (style vega) and styled by
`packages/ui/src/solid-ui.css`, scoped under `.style-vega` on `<body>`. Port
more the same way: copy the component and its vega rules, drop comments and
point imports at `../lib/cn.ts`. See ADR 0018.

ui-sdk components from `@ui-sdk/solid/<name>` still work for anything not
ported yet; `web.css` styles them from the same tokens. To restyle one part
everywhere, target its `data-slot` in `styles.css` inside `@layer components`.
For a one-off, add Tailwind classes on the element. Don't use `!important`.

Links have no underline by default. Underline inline links on hover with
`underline-offset-4 hover:underline`. Nav links mark the current page with the
router's `aria-current="page"`, a filled background and a heavier weight.

## 6. Themes

Auto follows the OS. The toggle offers Light, Dark (charcoal: neutral-850 page, lighter neutral-800 cards) and Darker (true black page, near-black cards, for
OLED screens), writes `data-theme` on `<html>` and remembers it; a nonce'd boot
script applies it before paint. Each theme is a `[data-theme="x"]` block
in `tokens.css`. To add one, add a block and an entry in `themes` in
`ThemeToggle.tsx`; the `dark:` variant covers `dark` and `darker`. For a
light-only product set `color-scheme: light` on `:root`.

## 7. How the cascade is wired

`styles.css` imports, in order: ui-sdk's `layer.css` (behaviour CSS in the
lowest `ui-sdk` layer), `tokens.css` (unlayered, so token values always win),
Tailwind, ui-sdk's `web.css` inside `layer(components)` so Tailwind's
reset sits below it and utilities above it, then `solid-ui.css` in the same
layer after it, so solid-ui's rules win over ui-sdk's defaults and a utility
class on a component still wins over both. Don't move `tokens.css` into a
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
`--skeleton-highlight` in `tokens.css`. See ADR 0018.

## 9. Tables

Use `Table` and its parts (`TableHeader`, `TableBody`, `TableFooter`,
`TableRow`, `TableHead`, `TableCell`, `TableCaption`) from `@app/ui`, copied
from solid-ui. The component enforces what it can:

- `numeric` on a `TableCell` aligns it to the end in tabular figures; give the
  matching `TableHead` `align="end"`. Text stays start-aligned.
- `TableHead` defaults to `scope="col"`; pass `scope="row"` for a cell that
  names its row.
- `density`: `condensed` (about 28px rows), `regular` (solid-ui's 36px, default) or
  `relaxed` (about 48px). On touch screens rows are at least 44px.
  On touch screens rows and headers are at least 44px.
- `striped` for wide tables, `stickyHeader` with a `max-h-*` in
  `containerClass` for long ones.

Always add a `TableCaption` (use `class="sr-only"` to hide it): axe in
`pnpm test:lab` checks the lab's Table story in light and dark.
