# Solid + Effect template

A production-shaped starting point: Solid 2 with streaming SSR, an Effect 4 API
with a shared typed contract, Better Auth, Postgres via Drizzle, and the
security, observability, accessibility and tooling a real app needs on day one.

## Quick start

```sh
corepack enable
pnpm install
pnpm bootstrap                   # .env with generated secrets, Postgres, migrations
pnpm dev                         # web on :5173, api on :3000
pnpm test:e2e                    # starts both apps if they aren't running
```

Open http://localhost:5173, create an account, add a note. API docs are at
http://localhost:5173/api/docs. `pnpm db:start`, `pnpm db:stop` and
`pnpm db:studio` manage the development database. If port 5432 is taken, set
`POSTGRES_PORT` in `.env` and run `pnpm bootstrap` again to update `DATABASE_URL`.

## Production-like run

```sh
pnpm bootstrap         # or copy .env.example and set BETTER_AUTH_SECRET,
                       # POSTGRES_PASSWORD and POSTGRES_APP_PASSWORD
docker compose up --build
```

Caddy serves everything on https://localhost with its local CA. Set
`SITE_ADDRESS` to your domain for a public certificate; compose derives the
API's `PUBLIC_URL` from it, so the dev value in `.env` does not apply. The API
connects as a DML-only role that Postgres creates on first start; migrations
run as the owner. Health: `/api/health` (liveness), `/api/ready` (database).
`docker compose --profile observability up` adds Jaeger on 127.0.0.1:16686;
set `OTEL_EXPORTER_OTLP_ENDPOINT=http://jaeger:4318`.

## What's inside

| Area     | Choice                                                       | Where               |
| -------- | ------------------------------------------------------------ | ------------------- |
| Web      | Solid 2, Vite start mode, SSR, `@solidjs/router`             | `apps/web`          |
| UI       | ui-sdk components, OKLCH design tokens, Tailwind v4          | `packages/ui`       |
| API      | Effect 4 `HttpApi`, OpenAPI + Scalar docs                    | `apps/api`          |
| Contract | Effect Schema, shared by API and web client                  | `packages/contract` |
| Auth     | Better Auth, cookie sessions                                 | `apps/api/src/auth` |
| Data     | Postgres, Drizzle ORM, drizzle-kit migrations                | `apps/api/src/db`   |
| Logs     | One canonical JSON line per request, OTLP tracing            | ADR 0003            |
| Security | Nonce CSP, headers, CSRF origin check, rate limits           | ADR 0004            |
| a11y     | ui-sdk primitives, axe in every e2e page test                | ADR 0010            |
| i18n     | Typed messages, locale negotiation, `Intl`                   | ADR 0011            |
| Flags    | OpenFeature, SSR-delivered flags, usage tracking             | ADR 0013            |
| Lab      | Dev-only component and token workbench, axe in both themes   | `apps/lab`          |
| Tests    | Vitest + `@effect/vitest`, Playwright + axe                  |                     |
| Bench    | tinybench micro, autocannon load, bundle budget              | `bench`             |
| Tooling  | pnpm catalog, TS 7, Biome, lefthook, Changesets              |                     |
| CI       | lint, types, tests, e2e, audit, gitleaks, CodeQL, Trivy, lab | `.github/workflows` |

## Customise

- **Name:** `pnpm rename my-app --scope my-scope` renames the package, the
  compose projects and (optionally) the `@app/*` scope. Run `pnpm install` after.
- **Brand:** edit the first block of `packages/ui/src/tokens.css`.
- **SPA instead of SSR:** set `ssr: false` in `apps/web/vite.config.ts`.
- **New feature:** follow the Notes slice end to end (ADR 0009).
- **Feature flag:** add it to `packages/contract/src/Flags.ts`, gate with `<Feature>` (ADR 0013).
- **Design system:** `docs/design-system.md` (rebrand in five variables).
- **Lab:** `pnpm lab` opens http://localhost:5180 with every component and token,
  a live rebrand panel and a contrast table. Never built for production (ADR 0015).
- **Settings:** one config per domain in `apps/api/src/config`, merged in
  `AppConfig`. The env parity test tells you where a new variable is missing (ADR 0016).
- **Decisions:** `docs/adr`. Code has no comments by design (ADR 0002).

## Benchmarks

```sh
pnpm bench          # schema encode/decode micro benchmarks
pnpm bench:size     # entry-chunk and total gzip budgets (fail CI when exceeded)
pnpm bench:load     # autocannon, including signed-in /notes; raise RATE_LIMIT_MAX first
```
