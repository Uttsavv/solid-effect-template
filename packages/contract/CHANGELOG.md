# @app/contract

## 0.1.0

### Minor Changes

- bddfb59: Add feature flags through OpenFeature, delivered with the server-rendered page, plus `<Feature>`, `useFlag`, `<TrackFeature>` and `track()` for gating UI and recording feature usage. Notes gets a flagged search box as the example.
- 6a32863: Harden the template after a full review: safer error responses and logs, request body and per-account sign-in limits, a readiness endpoint, refreshed session cookies, a smaller first page load, contract-backed form validation, and accessibility fixes for contrast, focus and announcements.

### Patch Changes

- f3ec490: Notes can be edited in place, and deleting a note asks for confirmation first. Forms no longer wipe what you typed when sent before the page has loaded. Signed-out visitors and ended sessions are sent to sign in with a short explanation, home links signed-in users to their notes, and the sign-in and sign-up pages send them there too. Sign-in errors use the app's own wording, the password rule no longer repeats under an error, search announces how many notes match, grid cards keep their own height, and page titles include the app name. The API docs no longer load third-party fonts or show the AI assistant, and their sections are named System and Account.
