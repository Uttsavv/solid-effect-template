# 0009. Deep modules and tracer bullets

Status: Accepted
Date: 2026-12-20

## Decision

- **Deletion test.** Add a module only if deleting it would spread complexity
  to its callers (`api()`, `Database.use`, `CanonicalLog.annotate`). If
  complexity would vanish instead, it is a pass-through: do not add it.
- **Real seams only.** A seam needs two adapters (`Notes`: Postgres and
  memory). With one adapter, inline it.
- **Tracer bullets.** Build a feature as a thin slice through contract,
  repository, handler, page and e2e test, then widen it. Notes is the
  reference slice.
