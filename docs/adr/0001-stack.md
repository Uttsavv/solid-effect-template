# 0001. Stack

Status: Accepted, amended by [0017](0017-security-only-updates.md)
Date: 2026-12-20

## Context

The template must be fast on the client, typed end to end, and boring to
operate. Solid 2.0 shipped stable in late 2026 and retired SolidStart; its
replacement is start mode in `@solidjs/vite-plugin`. Effect 4 merged its HTTP,
SQL and observability modules into `effect` itself.

## Decision

- **Web:** Solid 2 with `@solidjs/vite-plugin` start mode, `ssr: true`,
  streaming render, `@solidjs/router` 2, Tailwind v4, ui-sdk.
  Switching to a static SPA is `ssr: false` in `vite.config.ts`.
- **API:** a separate Node service built with Effect 4 `HttpApi`.
  No Hono: Effect's router already does routing, middleware, compression and
  rate limiting, and Better Auth mounts as a plain web handler.
- **Auth:** Better Auth (email and password to start), cookie sessions.
- **Data:** Postgres with Drizzle ORM and drizzle-kit migrations.
- **Validation:** Effect Schema for the HTTP contract (required by `HttpApi`);
  Zod for client forms and the web env file (Standard Schema, and Better Auth
  already depends on it).
- **Tooling:** pnpm workspaces with a version catalog, TypeScript 7, Biome,
  lefthook, Vitest with `@effect/vitest`, Playwright, Changesets, Renovate.
- **TanStack:** not installed. Solid 2's async primitives and the router's
  `query` cover data loading. Add TanStack Query or Table only when a feature
  needs offline caching, infinite lists or heavy tables.

## Consequences

Solid 2 and its ecosystem are new; some libraries (Better Auth's Solid
bindings, TanStack Solid adapters) still target Solid 1 or are release
candidates. We use framework-agnostic clients where that happens.
