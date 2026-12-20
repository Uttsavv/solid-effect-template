# 0004. Security model

Status: Accepted, amended by [0014](0014-review-hardening.md) and [0017](0017-security-only-updates.md)
Date: 2026-12-20

## Decision

**Transport and headers.** The web server sets a per-request nonce CSP with
`'strict-dynamic'`, no `'unsafe-inline'` in production, `frame-ancestors
'none'`, `base-uri 'none'`, `form-action 'self'`, HSTS (one year, no
`preload` until the domain owner opts in), COOP, a restrictive
Permissions-Policy and `no-store` on HTML. The API sends `default-src 'none'`
plus the same hardening headers and `no-store` on every response. `style-src-attr 'unsafe-inline'` is the one relaxation: ui-sdk renders
visually hidden form inputs with `style` attributes during SSR. Style
attributes cannot load resources or run script, while `<style>` elements and
all scripts still need the nonce. The e2e suite fails on any CSP violation.

**Same origin.** Browser and API share one origin (Caddy routes `/api/*`), so
there is no CORS configuration to get wrong and cookies stay first party.

**Sessions.** Better Auth cookies are `HttpOnly`, `SameSite=Lax`, `Secure` in
production and prefixed `app.`. A signed cookie cache (5 minutes) saves a
database read per request; revoking a session takes up to that long to apply
everywhere.

**CSRF.** A state-changing API request passes when its `Origin` is in
`PUBLIC_URL`/`TRUSTED_ORIGINS`. With no `Origin`, it passes only when
`Sec-Fetch-Site` is `same-origin` or absent; absent covers server-to-server
calls such as SSR, which carry no ambient browser credentials. Browsers that
send cross-site requests always send one of the two headers, so those are
rejected. Together with `SameSite=Lax` and JSON-only bodies this blocks
cross-site form and fetch attacks. Better Auth applies its own origin check to
`/api/auth/*`.

**Rate limits.** The API limits every client IP (default 300 per minute) with
`HttpMiddleware.rateLimit`. Its store is in memory: switch to
`RateLimiter.layerStoreRedis` before running more than one replica. Better
Auth limits sign-in to 5 and sign-up to 3 per minute per IP, stored in
Postgres so they hold across replicas. With `NODE_ENV=test` (e2e runs only) Better Auth's limits are off so suites can create many accounts. Client IPs come from `X-Forwarded-For`
only when `TRUST_PROXY=true`, which compose sets because Caddy overwrites it.

**Passwords.** 12 to 128 characters, hashed by Better Auth (scrypt). Email
verification is off until an email sender is wired; turn on
`requireEmailVerification` at the same time.

**Authorisation.** Repositories take the owner id on every call, so a handler
cannot read or write another user's rows by forgetting a filter.

**Config.** `BETTER_AUTH_SECRET` must be at least 64 hex characters
(`openssl rand -hex 32`) or the API refuses to start; `.env.example` leaves it
empty on purpose. Secrets are `Redacted` in Effect
Config and never logged. Compose refuses to start without them.

**Supply chain.** pnpm refuses packages younger than 24 hours and runs no
install scripts except an allow-list. Dependencies change by hand or through
Dependabot security updates only, and actions are pinned to commit SHAs (ADR
0017). CI runs `pnpm audit`, gitleaks, CodeQL and Trivy on both images, daily as
well as on every change.

**Containers.** Non-root user, read-only filesystem, all capabilities dropped,
`no-new-privileges`, an init process, health checks, and no published
Postgres port. Jaeger binds to 127.0.0.1.
