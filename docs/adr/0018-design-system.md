# 0018. Design system

Status: Accepted
Date: 2026-12-20

## Context

We want the shadcn/ui look people expect from a modern template without
giving up ui-sdk's behaviour (focus management, ARIA, keyboard support).
[solid-ui](https://www.solid-ui.com) is the shadcn/ui port for Solid 2. It is
built on ui-sdk, so it styles the same primitives, and it is copy-and-own:
components are source files in the repo, not a dependency.

## Decision

- **Rebrand in two files.** `packages/ui/src/palette.ts` holds brand and
  neutral hue and chroma, generated into OKLCH ramps by `pnpm palette`.
  `tokens.css` maps the ramps to roles with shadcn's names (`--background`,
  `--primary`, `--muted`, `--border`, `--ring`, `--radius` and their `-foreground` pairs) with `light-dark()`;
  chroma 0 gives shadcn's neutral greys. Colour and responsive rules are in
  `docs/design-system.md` and enforced by `pnpm check:colors` and the
  `responsive.spec.ts` suites. Tailwind utilities (`bg-background`,
  `text-muted-foreground`) and ui-sdk's `--ui-*` variables both map onto the
  tokens, so utilities, solid-ui and ui-sdk components always agree.
- **Accessible defaults.** Components use solid-ui's vega rules unchanged,
  apart from the press scale (see Motion) and the table's density options.
  The palette is solid-ui's neutral preset, except where a pair would miss
  WCAG AA: `--input` is darker so input edges reach 3:1, and `--destructive`
  is darker in light mode and lighter in dark mode so red text on the soft
  destructive button reaches 4.5:1.
- **Components.** solid-ui components live in `packages/ui/src/components`
  with their vega rules in `solid-ui.css`, scoped under `.style-vega` on
  `<body>`. `TextField` keeps ui-sdk's `Field` for label, description and
  error wiring. Port more from solid-ui when a page needs them; use ui-sdk
  components directly until then. `@app/ui` adds nothing else: thin
  re-exports and style-only wrappers fail the deletion test (ADR 0009).
- **Themes.** Auto (no attribute, follows the OS), Light, Dark and Darker
  (near-black OLED), set by `data-theme` on `<html>`. A nonce'd boot script
  applies the stored choice before paint.
- **Cascade.** ui-sdk's behaviour layer, then `tokens.css` unlayered so brand
  values beat ui-sdk's `:root` defaults, Tailwind, ui-sdk's `web.css` in
  `layer(components)`, then `solid-ui.css` in the same layer after it, so
  solid-ui beats ui-sdk's defaults and a utility class passed to a component
  (`<Button class="h-12">`) beats both, as `className` does in shadcn/ui.
  `e2e/design-system.spec.ts` and the lab's utility override test guard this.
- **Links.** No underline by default. Nav links mark the current page with
  `aria-current="page"`, a filled background and a heavier weight, so colour
  is never the only cue.
- **Motion.** CSS transitions only, no animation library. They key off
  ui-sdk's `data-starting-style` and `data-ending-style` by `data-slot`, so
  every ui-sdk component animates without wrappers and exits finish before
  unmount. Durations are tokens in `motion.css`, at most 250ms, exits 120ms,
  always `ease-out` for enter and exit. Tabs panels and switch thumbs do not
  animate because they change often and the change is already clear. Sheets
  keep ui-sdk's own motion.
- **Reduced motion through tokens, not a global override.** The `--motion-*`
  scale and offset tokens collapse, so motion becomes a fade and loops stop.
  Custom animation must read those tokens or add a `motion-reduce:` variant.
- **Loading.** `Skeleton` is token-coloured, `aria-hidden`, sized like the
  real content, with a compositor-only sweep; the group is announced by one
  `role="status"`. `Shimmer` animates `background-position` on clipped text
  and keeps `color` at `--muted-foreground`, so contrast holds on every frame.
- The axe helper waits for running CSS transitions and finite animations
  (not looping skeletons) before it scans, so a theme switch is checked in its
  settled state.

How-to, components and rules live in `docs/design-system.md`. New design
rules go there as sections, not as new records.

## Consequences

- solid-ui updates are pulled by hand: copy the component and its vega rules,
  remove comments (ADR 0002) and fix imports.
- Agentation (visual annotation for agents) was considered but requires React;
  the lab has its own annotate mode instead.
