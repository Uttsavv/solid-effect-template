# 0012. Feature folders in the web app

Status: Accepted
Date: 2026-12-20

## Context

Folders by technical kind (`components/`, `hooks/`, `services/`) scatter one
feature over many places and invite every file to import every other. We
want deep modules: a small public surface that hides a lot of behaviour.

## Decision

```
apps/web/src/
  App.tsx, Document.tsx, router.ts, middleware.ts   app wiring
  routes/        one thin file per URL: <Title> plus a feature component
  features/<x>/  everything for one feature; index.ts is its only public face
  ui/            app-level layout shared by routes (Shell)
  lib/           feature-agnostic helpers (api client, form parsing)
  i18n/          optional translations
```

Brand-level, reusable components live in `packages/ui`, not `ui/`.

Rules, checked by `pnpm check:boundaries` (`scripts/boundaries.ts`) in CI
and pre-commit:

- Code outside `features/x` imports it only through `features/x/index.ts`.
  One feature may use another's public API (notes uses auth's session).
- Only `router.ts` imports `routes/`.
- `lib/`, `ui/` and `i18n/` never import features.

A new feature starts as `features/<name>/index.ts` exporting one component
and grows inward. Deleting the folder plus its route should delete the
feature (the deletion test, ADR 0009).

## Data fetching

Router `query()` plus Solid 2 async memos, optimistic stores and actions
cover caching, deduplication, revalidation and optimistic updates, so
TanStack Query is not included. Revisit for heavy client-only caching
such as infinite lists or offline mutation queues.

## Consequences

Cross-feature reuse goes through a deliberate export. Moving a feature to a
package later is a folder move.
