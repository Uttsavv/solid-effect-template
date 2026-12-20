# Solid + Effect template

A production-shaped starting point: Solid 2 with streaming SSR, an Effect 4 API
with a shared typed contract, Better Auth, Postgres via Drizzle, and the
security, observability, accessibility and tooling a real app needs on day one.

## Quick start

```sh
corepack enable
pnpm install
cp .env.example .env            # set BETTER_AUTH_SECRET: openssl rand -hex 32
docker compose -f docker-compose.dev.yml up -d db
pnpm db:migrate
pnpm dev                         # web on :5173, api on :3000
```

Open http://localhost:5173, create an account, add a note. API docs are at
http://localhost:5173/api/docs.

## Production-like run

```sh
cp .env.example .env   # set POSTGRES_PASSWORD and BETTER_AUTH_SECRET (openssl rand -hex 32)
docker compose up --build
```

Caddy serves everything on https://localhost with its local CA (set
`SITE_ADDRESS` and `PUBLIC_URL` to your domain for a public certificate).
`docker compose --profile observability up` adds Jaeger on 127.0.0.1:16686;
set `OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4318`.

## What's inside

| Area     | Choice                                                     | Where               |
| -------- | ---------------------------------------------------------- | ------------------- |
| Web      | Solid 2, Vite start mode, SSR, `@solidjs/router`           | `apps/web`          |
| UI       | ui-sdk components, OKLCH design tokens, Tailwind v4        | `packages/ui`       |
| API      | Effect 4 `HttpApi`, OpenAPI + Scalar docs                  | `apps/api`          |
| Contract | Effect Schema, shared by API and web client                | `packages/contract` |
| Auth     | Better Auth, cookie sessions                               | `apps/api/src/auth` |
| Data     | Postgres, Drizzle ORM, drizzle-kit migrations              | `apps/api/src/db`   |
| Logs     | One canonical JSON line per request, OTLP tracing          | ADR 0003            |
| Security | Nonce CSP, headers, CSRF origin check, rate limits         | ADR 0004            |
| a11y     | ui-sdk primitives, axe in every e2e page test              | ADR 0010            |
| i18n     | Typed messages, locale negotiation, `Intl`                 | ADR 0011            |
| Tests    | Vitest + `@effect/vitest`, Playwright + axe                |                     |
| Lab      | Dev-only component and token workbench, axe in both themes | `apps/lab`          |
| Bench    | tinybench micro, autocannon load, bundle budget            | `bench`             |
| Tooling  | pnpm catalog, TS 7, Biome, lefthook, Changesets, Renovate  |                     |
| CI       | lint, types, tests, e2e, audit, gitleaks, CodeQL, Trivy    | `.github/workflows` |

## Customise

- **Brand:** edit the first block of `packages/ui/src/tokens.css`.
- **SPA instead of SSR:** set `ssr: false` in `apps/web/vite.config.ts`.
- **New feature:** follow the Notes slice end to end (ADR 0009).
- **Design system:** `docs/design-system.md` (rebrand in five variables).
- **Lab:** `pnpm lab` opens http://localhost:5180 with every component and token,
  a live rebrand panel and a contrast table. Never built for production (ADR 0014).
- **Decisions:** `docs/adr`. Code has no comments by design (ADR 0002).

## Benchmarks

```sh
pnpm bench          # schema encode/decode micro benchmarks
pnpm bench:size     # client bundle gzip budget (fails CI when exceeded)
pnpm bench:load     # autocannon against a running stack; raise RATE_LIMIT_MAX first
```
