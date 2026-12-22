# @app/web

## 0.2.0

### Minor Changes

- 1461a26: Match shadcn/ui's default look (h-9 controls, rounded-md, soft shadows, solid destructive buttons) and make Dark a charcoal theme distinct from the true-black Darker theme.
- 632e6e5: Components now use solid-ui's vega styles as shipped: the soft red destructive button, ring-edged cards, compact button padding, roomier form fields and the plain table. Colours only differ where WCAG AA needs them to.

### Patch Changes

- 0395e01: Editing a note no longer loses text when you open another note, or press Escape, while the first one is still saving. `TextField` accepts `readOnly`.
- 632e6e5: Classes passed to `Button`, `Card`, `Input` and the other `@app/ui` components now override their built-in styles, as `className` does in shadcn/ui. Card titles are 16px again, disabled inputs use a light fill instead of a heavy grey, and the button press animation is smooth.
- Updated dependencies [7f39056]
- Updated dependencies [0395e01]
- Updated dependencies [1461a26]
- Updated dependencies [632e6e5]
- Updated dependencies [632e6e5]
  - @app/ui@0.2.0

## 0.1.0

### Minor Changes

- bddfb59: Add feature flags through OpenFeature, delivered with the server-rendered page, plus `<Feature>`, `useFlag`, `<TrackFeature>` and `track()` for gating UI and recording feature usage. Notes gets a flagged search box as the example.
- f3ec490: Notes can be edited in place, and deleting a note asks for confirmation first. Forms no longer wipe what you typed when sent before the page has loaded. Signed-out visitors and ended sessions are sent to sign in with a short explanation, home links signed-in users to their notes, and the sign-in and sign-up pages send them there too. Sign-in errors use the app's own wording, the password rule no longer repeats under an error, search announces how many notes match, grid cards keep their own height, and page titles include the app name. The API docs no longer load third-party fonts or show the AI assistant, and their sections are named System and Account.
- 6a32863: Harden the template after a full review: safer error responses and logs, request body and per-account sign-in limits, a readiness endpoint, refreshed session cookies, a smaller first page load, contract-backed form validation, and accessibility fixes for contrast, focus and announcements.
- b1b708a: Fix nav links that did nothing after the page loaded, and restyle the app with solid-ui (shadcn) components, tokens and a new Darker theme.

### Patch Changes

- 977fd38: Colours now come from OKLCH ramps generated with culori (`pnpm palette`), and components may only use role tokens, enforced by `pnpm check:colors`. Controls reach 44px on touch screens, the app pads for safe areas, and the lab measures contrast in Light, Dark and Darker.
- 603b0de: Split the API settings into one config per domain, merged and validated at startup. Every setting in `.env` now reaches the production containers, an env parity test keeps the lists in sync, and `pnpm bootstrap` sets up a fresh checkout in one command. Releases no longer fail while formatting changelogs. Renovate is gone: dependencies change only by hand or through Dependabot security updates, actions are pinned to commit SHAs, and a daily audit fails on high or critical advisories.
- c8214d4: The inline note editor's Save button is now secondary, so Add note stays the one primary action on the notes page.
- e290ce4: Add motion tokens, enter and exit transitions for popups, dialogs, toasts and accordions, and `Skeleton` and `Shimmer` loading states. The notes list now shows skeleton rows while it loads, and everything falls back to a fade for people who prefer reduced motion.
- ce34ea5: Typing the next note while the previous one saves no longer loses the new text. The form clears as soon as a note is added, and if saving fails, the note's text comes back into the form.
- 6c88fa9: The web server no longer exits when the API is down, slow or rate limiting while it renders the notes page. The page shows its error message instead.
- Updated dependencies [977fd38]
- Updated dependencies [bddfb59]
- Updated dependencies [23f2604]
- Updated dependencies [e290ce4]
- Updated dependencies [f3ec490]
- Updated dependencies [6a32863]
- Updated dependencies [7b4775b]
- Updated dependencies [b1b708a]
- Updated dependencies [f5ec186]
- Updated dependencies [03ed218]
  - @app/ui@0.1.0
  - @app/contract@0.1.0
