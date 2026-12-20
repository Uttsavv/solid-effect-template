# Changesets

Run `pnpm changeset` in any PR that changes behaviour. Pick the packages it
touches and a bump level, and write one line a user would understand.

`pnpm changeset version` (run by the release workflow on `main`) turns pending changesets
into version bumps and per-package `CHANGELOG.md` entries.
