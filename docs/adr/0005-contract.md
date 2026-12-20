# 0005. Shared contract and typed client

Status: Accepted
Date: 2026-12-20

## Decision

`packages/contract` holds the `HttpApi` definition, domain schemas, errors and
the `Authenticated` middleware tag. The API implements it; the web app derives
its client from it with `HttpApiClient`, so renaming a field breaks the build
on both sides. All routes live under `/api` so one proxy rule routes them.

`CurrentUser` and `Authenticated` are declared in the contract so handlers can
depend on them; only the API knows how they are resolved (Better Auth). Cookie
auth is not declared as an OpenAPI security scheme: doing so would change how
`Authenticated` receives credentials, and the docs page says sign-in is
required.

**Errors.** Responses the edge middleware writes have contract schemas:
`Forbidden`, `TooManyRequests`, `RouteNotFound` and `ServiceUnavailable`.
`EdgeGuard` is a contract middleware on every group that declares the first
two, so the typed client decodes them. Its API implementation passes through,
because enforcement happens in the edge middleware (ADR 0003), which also
covers Better Auth routes outside `HttpApi`.

**Form rules.** Account and note limits, `SignInInput` and `SignUpInput` live
in the contract. The web validates forms with those schemas and maps each
failing field to a translated message, so the browser and API agree and zod
does not ship to the client.

**Client.** The web app calls the API through one function, `api(call)` in
`apps/web/src/lib/api.ts`. It builds one client per origin, hides base URLs
and supplies per-call headers through a context reference. During SSR it
forwards the visitor's `cookie`, `user-agent`, `accept-language` and client IP
(`x-forwarded-for`, so API rate limits see the visitor and not the web
server), times out after 5 seconds and follows the request's abort signal.
Refreshed session cookies from SSR calls are appended to the page response
while its head is open. Failures become `ApiError` with the error's tag.

The client is built with `Effect.runSync`, not a cached promise. Solid 2
re-runs async memos during hydration with `Promise` and `fetch` swapped for
never-settling mocks, so a client promise cached on that run would hang every
later call and every navigation waiting on one.

All routes are lazy, so Effect is not in the entry chunk.

## Consequences

The Effect runtime and schemas ship to the browser: about 90 kB gzipped of the
190 kB total in this template. If first-load size matters more than runtime
validation of responses, replace `api()`'s body with `fetch` and type-only
imports from the contract; callers do not change.
