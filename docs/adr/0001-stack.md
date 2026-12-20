# 0001. Stack

Status: Accepted
Date: 2026-12-20

## Context

The template must be fast on the client, typed end to end, and boring to
operate. Solid 2.0 shipped stable in late 2026 and retired SolidStart; its
replacement is start mode in `@solidjs/vite-plugin`. Effect 4 merged its HTTP,
SQL and observability modules into `effect` itself.

## Decision

- **Web:** Solid 2 with `@solidjs/vite-plugin` start mode, `ssr: true`,
  streaming render, `@solidjs/router` 2, Tailwind v4, solid-ui components on
  ui-sdk behaviours (ADR 0018). Switching to a static SPA is `ssr: false` in
  `vite.config.ts`.
- **API:** a separate Node service built with Effect 4 `HttpApi`.
  No Hono: Effect's router already does routing, middleware, compression and
  rate limiting, and Better Auth mounts as a plain web handler.
- **Auth:** Better Auth (email and password to start), cookie sessions.
- **Data:** Postgres with Drizzle ORM and drizzle-kit migrations.
- **Validation:** Effect Schema for the HTTP contract and for forms (ADR 0005);
  Zod only for the web env file and inside Better Auth.
- **Tooling:** pnpm workspaces with a version catalog, TypeScript 7, Biome,
  lefthook, Vitest with `@effect/vitest`, Playwright, tinybench and autocannon
  benchmarks, Changesets. Every PR
  carries a changeset, and the release workflow turns them into versions and
  per-package changelogs. When the repository does not let Actions open pull
  requests, the workflow still pushes `changeset-release/main` and ends with a
  warning instead of failing, so main stays green. Any other release failure
  still fails the job.
- **TanStack:** not installed. Solid 2's async primitives and the router's
  `query` cover caching, deduplication, revalidation and optimistic updates.
  Add TanStack Query or Table only when a feature needs offline caching,
  infinite lists or heavy client-side tables.
- **Dependency updates are manual or security-only.** No Renovate.
  `.github/dependabot.yml` sets `open-pull-requests-limit: 0`, so Dependabot
  opens PRs only for advisories (with security updates on in repository
  settings). Upgrade by bumping the catalog, reading the changelog and running
  the full checks. Automatic updates are a supply-chain risk in their own
  right. Supply-chain settings are in ADR 0004.
- **CI** fails on lint, types, tests, e2e, comments (ADR 0002), feature
  boundaries (ADR 0012), migrations that drift from the schema, an entry chunk
  over its gzip budget (`pnpm bench:size`), high advisories, leaked secrets and
  fixable image CVEs, and when a PR has no changeset (label `no-changeset` to
  skip). It runs daily as well as on every change.

## Consequences

Solid 2 and its ecosystem are new; some libraries (Better Auth's Solid
bindings, TanStack Solid adapters) still target Solid 1 or are release
candidates. We use framework-agnostic clients where that happens.
Dependencies age until someone upgrades them, so schedule upgrade passes.
