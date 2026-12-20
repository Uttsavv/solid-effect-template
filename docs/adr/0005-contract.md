# 0005. Shared contract and typed client

Status: Accepted, amended by [0014](0014-review-hardening.md)
Date: 2026-12-20

## Decision

`packages/contract` holds the `HttpApi` definition, domain schemas, errors and
the `Authenticated` middleware tag. The API implements it; the web app derives
its client from it with `HttpApiClient`, so renaming a field breaks the build
on both sides. All routes live under `/api` so one proxy rule routes them.

`CurrentUser` and `Authenticated` are declared in the contract so handlers can
depend on them; only the API knows how they are resolved (Better Auth).

The web app calls the API through one function, `api(call)` in
`apps/web/src/lib/api.ts`. It hides base URLs and, during SSR, forwards
the visitor's `cookie`, `user-agent`, `accept-language` and client IP
(`x-forwarded-for`, so API rate limits see the visitor and not the web
server). It turns failures into `ApiError` with the error's tag.

## Consequences

The Effect runtime and schemas ship to the browser: about 90 kB gzipped of the
190 kB total in this template. If first-load size matters more than runtime
validation of responses, replace `api()`'s body with `fetch` and type-only
imports from the contract; callers do not change.
