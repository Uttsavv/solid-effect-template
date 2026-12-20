# 0009. Deep modules and tracer bullets

Status: Accepted
Date: 2026-12-20

## Decision

**Deep modules.** A module earns its place when its interface is much smaller
than what it hides (`api()`, `Database.use`, `CanonicalLog.annotate`,
`AuthForm`). Before adding one, apply the deletion test: if deleting it would
make complexity vanish rather than spread to its callers, it was a
pass-through, so do not add it. Callers and tests cross the same interface. A
seam is real only with two adapters (`Notes`: Postgres and memory); one
adapter is a hypothetical seam, so inline it.

**Tracer bullets.** Build features as thin, working slices through every
layer first: contract, repository, handler, client call, page, e2e test. The
Notes feature is the reference slice. Widen a slice only after it runs end to
end in CI.

Reference: Matt Pocock's codebase-design notes
(github.com/mattpocock/skills, docs/engineering/codebase-design.md).
