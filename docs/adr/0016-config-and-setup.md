# 0016. Per-domain configuration, env parity and one-command setup

Status: Accepted
Date: 2026-12-20

## Context

The API read every environment variable in one `Config.ts`, and every module
depended on the whole of it. The same variables were also listed in
`.env.example`, `docker-compose.yml`, the Dockerfiles and CI, with nothing
checking that the lists agreed. They drifted: the production compose file never
passed `RATE_LIMIT_*`, `TRUSTED_ORIGINS`, `TRUSTED_PROXY_HOPS`, `MAX_BODY_BYTES`
or `API_DOCS` to the API, and never passed `VITE_*` build arguments to the web
image, so setting them in `.env` silently did nothing.

A comparison with Better-T-Stack also showed that our first run took six manual
steps, including generating the auth secret by hand.

## Decision

- Each domain owns its configuration in `apps/api/src/config/`: `RuntimeConfig`,
  `HttpConfig`, `DatabaseConfig`, `AuthConfig`, `TelemetryConfig` and
  `FlagsConfig`. Each is a service with a static `config` descriptor.
- `AppConfig` combines them with `Config.all`, so a bad value anywhere fails at
  startup with every problem reported together. `AppConfigLive` provides each
  domain service separately, and a module asks only for the domains it uses.
  Tests build the same services with `provideAppConfig`.
- Variable names stay flat (`DATABASE_URL`, `PUBLIC_URL`,
  `OTEL_EXPORTER_OTLP_ENDPOINT`). We do not use `Config.nested`, because the
  prefixes would rename variables that hosting platforms and tools already know.
- An empty value means "use the default". Compose passes optional variables as
  `${NAME:-}` and the API falls back to its default, so `.env.example` leaves
  environment-dependent values such as `API_DOCS` empty.
- `apps/api/test/env-parity.test.ts` records the keys `AppConfig` actually reads
  through a recording `ConfigProvider`, and fails when one is missing from
  `.env.example` or from the production API container, when a `VITE_*` key from
  `apps/web/env.ts` is not a build argument of the web image, or when
  `.env.example` lists a key nothing reads.
- `pnpm bootstrap` creates `.env`, generates the secrets that are empty, starts
  the development database and runs migrations. It is not called `setup`,
  because `pnpm setup` is a built-in pnpm command. `pnpm db:start`, `db:stop` and
  `db:studio` wrap the development database.

## Consequences

Adding a setting means adding it to the domain config, `.env.example` and the
compose file, and the parity test says which one you missed. A new domain adds
one file and one line in `AppConfig`. If the API ever needs per-domain prefixes,
`Config.nested` can be applied inside a domain without touching the others.
