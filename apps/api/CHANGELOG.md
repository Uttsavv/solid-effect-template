# @app/api

## 0.1.0

### Minor Changes

- 603b0de: Split the API settings into one config per domain, merged and validated at startup. Every setting in `.env` now reaches the production containers, an env parity test keeps the lists in sync, and `pnpm bootstrap` sets up a fresh checkout in one command. Releases no longer fail while formatting changelogs. Renovate is gone: dependencies change only by hand or through Dependabot security updates, actions are pinned to commit SHAs, and a daily audit fails on high or critical advisories.
- bddfb59: Add feature flags through OpenFeature, delivered with the server-rendered page, plus `<Feature>`, `useFlag`, `<TrackFeature>` and `track()` for gating UI and recording feature usage. Notes gets a flagged search box as the example.
- 6a32863: Harden the template after a full review: safer error responses and logs, request body and per-account sign-in limits, a readiness endpoint, refreshed session cookies, a smaller first page load, contract-backed form validation, and accessibility fixes for contrast, focus and announcements.

### Patch Changes

- f7d54d6: `pnpm dev` and `pnpm build` work again in shells that expand globs, and the development Postgres port is configurable with `POSTGRES_PORT`.
- f3ec490: Notes can be edited in place, and deleting a note asks for confirmation first. Forms no longer wipe what you typed when sent before the page has loaded. Signed-out visitors and ended sessions are sent to sign in with a short explanation, home links signed-in users to their notes, and the sign-in and sign-up pages send them there too. Sign-in errors use the app's own wording, the password rule no longer repeats under an error, search announces how many notes match, grid cards keep their own height, and page titles include the app name. The API docs no longer load third-party fonts or show the AI assistant, and their sections are named System and Account.
- a3e37e0: A stranger can no longer lock someone out of sign-in by guessing wrong passwords from another address. Failed attempts are limited per email and address, with a wider cap per email.
- Updated dependencies [bddfb59]
- Updated dependencies [f3ec490]
- Updated dependencies [6a32863]
  - @app/contract@0.1.0
