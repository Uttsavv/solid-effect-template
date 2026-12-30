# 0021. Effect diagnostics fail the type check

Status: Accepted
Date: 2026-12-30

## Context

Code can use Effect and still be sloppy: `JSON.parse` with a cast, `fetch` or
`node:fs` inside a generator, `catch: (e) => e`. TypeScript accepts all of it.
The Effect language service has rules for these, but most of them are off by
default, and suggestions do not fail a build.

## Decision

- `pnpm typecheck` runs `effect-tsgo tsc`, the TypeScript 7 build that includes
  the Effect rules, in every package that uses Effect. CI and the pre-push hook
  already run it, so there is no extra step.
- The rules live once, in `packages/tsconfig/base.json`. Every default rule
  fails the check, suggestions included. On top of those we turn on the rules
  for untyped errors, unvalidated JSON, implicit concurrency and platform APIs
  used inside Effect code.
- `apps/api/src` and `packages/contract/src` are Effect all the way through, so
  plain `async`, `fetch`, `JSON`, `process.env`, `console` and timers fail there
  too. The web app is Solid first and may use them outside Effect code.
- `main.ts` may import `node:http`, because `NodeHttpServer` needs it.
- The HTTP, HttpApi, OTLP, rate limiter and test modules are marked unstable by
  Effect. We accept that for the ones in `allowedUnstableApis`; using another
  unstable module means adding it there.
- Tagged errors are not branded, because `_tag` already tells them apart.
- `pnpm install` patches the local TypeScript binary so editors show the same
  rules. The check does not depend on that patch.

## Consequences

`@effect/tsgo` ships a build per TypeScript version, so upgrade the two
together. Override paths are relative to `packages/tsconfig`; a path that
matches nothing is ignored without a warning, so update them when a folder
moves. There are no inline exceptions: `@effect-diagnostics` comments fail
`pnpm check:comments`.

No rule catches these, so look for them in review: `concurrency: "unbounded"`
over input of unknown size, an HTTP response used without checking its status,
user input in a file path or cache key, and a cast on data from outside.
