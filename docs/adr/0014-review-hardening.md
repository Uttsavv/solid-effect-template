# 0014. Hardening after the first full review

Status: Accepted
Date: 2026-12-20
Amends: 0003, 0004, 0005, 0007, 0008, 0010

## Context

A review of the whole template across architecture, security, Effect, Solid,
accessibility, DX and operations found places where the code and the earlier
records disagreed, and decisions the earlier records did not cover. This
record holds those decisions. Where it conflicts with an earlier record, this
one wins. Number 0013 is reserved for the feature-flag record on its own
branch.

## Decision

**One edge middleware (amends 0003, 0004).** `apps/api/src/http/Edge.ts`
is the only global middleware, so order is explicit: request id, origin
check, rate limit, then the app. Failures become responses with
`HttpServerError.causeResponse` before logging. A payload that fails the
contract is therefore a 400 logged at WARN with every security header, not a
500 at ERROR. Only 5xx lines carry an `error` field, and it holds error tags,
messages and stack frames with any `params:` text removed, never the raw
cause chain, so note bodies and emails stay out of logs.

**Logs and tracing (amends 0003).** Turning on OTLP adds its exporters on
top of the JSON console logger instead of replacing it. Caddy sets
`X-Request-Id` on every request; the web server logs one JSON line per request
with it and forwards it, `traceparent` and `tracestate` to the API, so one id
joins both lines.

**Limits (amends 0004).** Request bodies are capped at `MAX_BODY_BYTES`
(64 KiB) in the API, including Better Auth routes, and at 1 MB in Caddy.
Sign-in is limited per account (10 per 15 minutes) as well as per IP. When the
limiter store fails, `/api/auth/*` fails closed with 503 and other routes fail
open.

**Client IP (amends 0004).** With `TRUST_PROXY=true` the API takes the
address `TRUSTED_PROXY_HOPS` entries from the right of `X-Forwarded-For`, the
hop the trusted proxies saw, never the client-controlled leftmost value.
Caddy overwrites the header, so the default of 1 is right for compose. Behind
a load balancer, add `trusted_proxies` to the Caddyfile and keep 1. The web
server must only be reachable through Caddy because SSR forwards the header
it receives.

**Config (amends 0004).** `NODE_ENV` is required. Secure cookies and HSTS
follow `secureTransport`, which is true in production or whenever
`PUBLIC_URL` is https, so a deploy that forgets `NODE_ENV` does not ship
plain cookies. `PUBLIC_URL`, `TRUSTED_ORIGINS` and the secret fail as
`ConfigError` at boot. Compose derives `PUBLIC_URL` from `SITE_ADDRESS`, so
the dev value in `.env` cannot break the production-like run.

**Database roles (amends 0004, 0007).** Compose creates a runtime role with
DML rights only (`infra/postgres/10-app-role.sh`). Migrations run as the
owner; the API connects as the runtime role and cannot create tables or run
`COPY ... PROGRAM`.

**Database interface (amends 0007).** `Database` exposes `use`, `ping` and
`authAdapter`. `use` dies on failure with a `DatabaseError` that carries the
operation and Postgres error code only: repositories have no recovery to
offer, and a die keeps their signatures honest. Better Auth gets its Drizzle
adapter through `authAdapter`, the one sanctioned path to the raw client.
Both `Notes` adapters order newest first and cap at 200, and one contract
suite runs against both (Postgres when `TEST_DATABASE_URL` is set, as in CI).

**Errors in the contract (amends 0005).** Responses the edge writes have
contract schemas: `Forbidden`, `TooManyRequests`, `RouteNotFound` and
`ServiceUnavailable`. `EdgeGuard` is a contract middleware on every group
that declares the first two, so the typed client decodes them. Its API
implementation passes through because enforcement happens in the edge
middleware, which also covers Better Auth routes outside `HttpApi`. Cookie
auth is not declared as an OpenAPI security scheme: doing so would change how
`Authenticated` receives credentials, and the docs page says sign-in is
required.

**Shared form rules (amends 0005).** Account and note limits, `SignInInput`
and `SignUpInput` live in the contract. The web validates forms with those
schemas and maps each failing field to a translated message, so the browser
and API agree and zod does not ship to the client.

**Web client (amends 0005).** All routes are lazy, so Effect is not in the
entry chunk. `api()` builds one client per origin and supplies per-call
headers through a context reference. SSR calls time out after 5 seconds and
follow the request's abort signal. Refreshed session cookies from SSR calls
are appended to the page response while its head is open. Page POSTs that
arrive before hydration get a 303 back to the page, so credentials never
reach the renderer. CSP violations are reported to `/api/csp-report`.

**Health (amends 0008).** `/api/health` is liveness and touches nothing.
`/api/ready` checks Postgres with a 2 second timeout. The web image's health
check hits `/healthz`, so it no longer fails when the API does. The web
server (`apps/web/server.mjs`) drains on SIGTERM, and compose gives both apps
25 seconds before SIGKILL. CI starts the built images with compose and checks
health, readiness and CSP through Caddy.

**Accessibility (amends 0010).** Input borders and the focus ring meet 3:1
in light and dark. Deleting a note moves focus to the next note or the list
heading; adds and deletes are announced in a polite status region; failed
sign-ins move focus to the alert; field rules are shown before submit.
`expectAccessible` scans every page in both colour schemes and both
`data-theme` overrides, including `/notes` and forms showing errors.

**Release and CI.** The release workflow runs `pnpm changeset version`
(`pnpm version` is npm's own command). CI fails when migrations drift from
the schema, when a PR has no changeset (label `no-changeset` to skip), or when
the entry chunk's import closure grows past its budget.

## Consequences

Logs are safer to ship but carry less detail for 5xx; reproduce with the
request id and the trace. The runtime role needs the owner to run migrations,
so a fresh volume must start with compose's init script. The per-account
sign-in limit lives in memory like the IP limit and needs the Redis store
before running more than one replica.
