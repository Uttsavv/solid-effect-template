# @app/ui

## 0.2.0

### Minor Changes

- 1461a26: Match shadcn/ui's default look (h-9 controls, rounded-md, soft shadows, solid destructive buttons) and make Dark a charcoal theme distinct from the true-black Darker theme.
- 632e6e5: Components now use solid-ui's vega styles as shipped: the soft red destructive button, ring-edged cards, compact button padding, roomier form fields and the plain table. Colours only differ where WCAG AA needs them to.

### Patch Changes

- 7f39056: Ghost and link buttons, such as a note's Edit and Delete, no longer show a filled background in the dark themes.
- 0395e01: Editing a note no longer loses text when you open another note, or press Escape, while the first one is still saving. `TextField` accepts `readOnly`.
- 632e6e5: Classes passed to `Button`, `Card`, `Input` and the other `@app/ui` components now override their built-in styles, as `className` does in shadcn/ui. Card titles are 16px again, disabled inputs use a light fill instead of a heavy grey, and the button press animation is smooth.

## 0.1.0

### Minor Changes

- 977fd38: Colours now come from OKLCH ramps generated with culori (`pnpm palette`), and components may only use role tokens, enforced by `pnpm check:colors`. Controls reach 44px on touch screens, the app pads for safe areas, and the lab measures contrast in Light, Dark and Darker.
- e290ce4: Add motion tokens, enter and exit transitions for popups, dialogs, toasts and accordions, and `Skeleton` and `Shimmer` loading states. The notes list now shows skeleton rows while it loads, and everything falls back to a fade for people who prefer reduced motion.
- 7b4775b: Shadows are now tokens. Tailwind's `shadow-*` utilities read `--elevation-*` in `tokens.css`, tinted from the neutral ramp, and one `--shadow-strength` number scales them all. The lab's Theme builder gets a Shadow strength knob and an Elevation block in its showcase.
- b1b708a: Fix nav links that did nothing after the page loaded, and restyle the app with solid-ui (shadcn) components, tokens and a new Darker theme.
- f5ec186: Add `Table` to the design system, with density, striped rows, sticky headers and numeric cells.

### Patch Changes

- 23f2604: Darken the light-theme destructive colour so destructive buttons meet 4.5:1 contrast, including on hover.
- f3ec490: Notes can be edited in place, and deleting a note asks for confirmation first. Forms no longer wipe what you typed when sent before the page has loaded. Signed-out visitors and ended sessions are sent to sign in with a short explanation, home links signed-in users to their notes, and the sign-in and sign-up pages send them there too. Sign-in errors use the app's own wording, the password rule no longer repeats under an error, search announces how many notes match, grid cards keep their own height, and page titles include the app name. The API docs no longer load third-party fonts or show the AI assistant, and their sections are named System and Account.
- 6a32863: Harden the template after a full review: safer error responses and logs, request body and per-account sign-in limits, a readiness endpoint, refreshed session cookies, a smaller first page load, contract-backed form validation, and accessibility fixes for contrast, focus and announcements.
- 03ed218: `data-theme` now works on any element, not only `<html>`, so part of a page can preview another theme.
