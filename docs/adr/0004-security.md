# 0004. Security model

Status: Accepted
Date: 2026-12-20

## Decision

**Transport and headers.** The web server sets a per-request nonce CSP with
`'strict-dynamic'`, no `'unsafe-inline'` in production, `frame-ancestors
'none'`, `base-uri 'none'`, `form-action 'self'`, HSTS (one year, no
`preload` until the domain owner opts in), COOP, a restrictive
Permissions-Policy and `no-store` on HTML. The API sends `default-src 'none'`
plus the same hardening headers and `no-store` on every response.
`style-src-attr 'unsafe-inline'` is the one relaxation: ui-sdk renders
visually hidden form inputs with `style` attributes during SSR. Style
attributes cannot load resources or run script, while `<style>` elements and
all scripts still need the nonce. CSP violations are reported to
`/api/csp-report`, and the e2e suite fails on any.

**Same origin.** Browser and API share one origin (Caddy routes `/api/*`), so
there is no CORS configuration to get wrong and cookies stay first party.

**Sessions.** Better Auth cookies are `HttpOnly`, `SameSite=Lax` and prefixed
`app.`. Secure cookies and HSTS follow `secureTransport`, which is true in
production or whenever `PUBLIC_URL` is https, so a deploy that forgets
`NODE_ENV` does not ship plain cookies. A signed cookie cache (5 minutes)
saves a database read per request; revoking a session takes up to that long
to apply everywhere.

**CSRF.** A state-changing API request passes when its `Origin` is in
`PUBLIC_URL`/`TRUSTED_ORIGINS`. With no `Origin`, it passes only when
`Sec-Fetch-Site` is `same-origin` or absent; absent covers server-to-server
calls such as SSR, which carry no ambient browser credentials. Browsers that
send cross-site requests always send one of the two headers, so those are
rejected. Together with `SameSite=Lax` and JSON-only bodies this blocks
cross-site form and fetch attacks. Better Auth applies its own origin check to
`/api/auth/*`. Page POSTs that arrive before hydration get a 303 back to the
page, so credentials never reach the renderer.

**Limits.** The API limits every client IP (default 300 per minute) with
`HttpMiddleware.rateLimit`. Sign-in is limited per email and client IP
(10 per 15 minutes), so a stranger guessing from elsewhere cannot lock the
owner out, and per email across all IPs (100 per hour) to slow distributed
guessing. Better Auth limits sign-in to 5 and sign-up to 3
per minute per IP, stored in Postgres so they hold across replicas. The other
limit stores are in memory: switch to `RateLimiter.layerStoreRedis` before
running more than one replica. When the limiter store fails, `/api/auth/*`
fails closed with 503 and other routes fail open. With `NODE_ENV=test` (e2e
runs only) Better Auth's limits are off so suites can create many accounts.
Request bodies are capped at `MAX_BODY_BYTES` (64 KiB) in the API, including
Better Auth routes, and at 1 MB in Caddy.

**Client IP.** With `TRUST_PROXY=true` the API takes the address
`TRUSTED_PROXY_HOPS` entries from the right of `X-Forwarded-For`, never the
client-controlled leftmost value. Caddy overwrites the header, so the default
of 1 is right for compose. Behind a load balancer, add `trusted_proxies` to
the Caddyfile and keep 1. The web server must only be reachable through Caddy
because SSR forwards the header it receives.

**Passwords.** 12 to 128 characters, hashed by Better Auth (scrypt). Email
verification is off until an email sender is wired; turn on
`requireEmailVerification` at the same time.

**Authorisation.** Repositories take the owner id on every call, so a handler
cannot read or write another user's rows by forgetting a filter.

**Config.** `NODE_ENV` is required. `BETTER_AUTH_SECRET` must be at least 64
hex characters (`openssl rand -hex 32`); `pnpm bootstrap` generates it.
`PUBLIC_URL`, `TRUSTED_ORIGINS` and the secret fail as `ConfigError` at boot.
Secrets are `Redacted` in Effect Config and never logged. Compose refuses to
start without them and derives `PUBLIC_URL` from `SITE_ADDRESS`.

**Database roles.** Compose creates a runtime role with DML rights only
(`infra/postgres/10-app-role.sh`). Migrations run as the owner; the API
connects as the runtime role and cannot create tables or run
`COPY ... PROGRAM`. A fresh volume must start with compose's init script.

**Supply chain.** pnpm refuses packages younger than 24 hours and runs no
install scripts except an allow-list. Dependencies change by hand or through
Dependabot security PRs only (ADR 0001). Actions are pinned to full commit
SHAs with the tag as a trailing comment. CI runs `pnpm audit --audit-level
high`, gitleaks, CodeQL and Trivy on both images (fixable high or critical
fails), daily as well as on every change. Images stay on version tags, run
`apk upgrade` at build time and rely on Trivy to surface base-image CVEs.

**Containers.** Non-root user, read-only filesystem, all capabilities dropped,
`no-new-privileges`, an init process, health checks, and no published
Postgres port. Jaeger binds to 127.0.0.1.
