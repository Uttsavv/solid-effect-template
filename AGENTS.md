# AGENTS.md

pnpm monorepo: Solid 2 SSR web app, Effect 4 API, shared HTTP contract.

## Map

- `packages/contract` HTTP API, schemas, errors. Change it first.
- `apps/api` Effect `HttpApi` on Node, Better Auth, Drizzle/Postgres.
- `apps/web` Solid 2 start mode (SSR), `@solidjs/router`, solid-ui on ui-sdk. Organised by feature: thin `routes/`, `features/<name>/index.ts` as the only public API (ADR 0012, `pnpm check:boundaries`).
- `apps/api/src/config` one config service per domain, merged and validated in `AppConfig`. Depend on the domain you need, not the whole config (ADR 0016).
- `packages/ui` design tokens and the few compositions worth having. Rebrand via `docs/design-system.md`; its colour and responsive rules are enforced by `pnpm check:colors` and the `responsive.spec.ts` suites.
- Feature flags: add the key to `packages/contract/src/Flags.ts`, a definition in `apps/api/src/flags/definitions.ts`, gate UI with `<Feature>` / `useFlag` and record usage with `track` (ADR 0013).
- `docs/adr` every non-obvious decision. Read the index before changing architecture.

## Commands

`pnpm bootstrap` · `pnpm dev` · `pnpm typecheck` · `pnpm test` · `pnpm test:e2e` · `pnpm lint` ·
`pnpm check:comments` · `pnpm check:boundaries` · `pnpm check:colors` · `pnpm palette` · `pnpm db:generate` · `pnpm db:migrate` ·
`pnpm db:check` · `pnpm db:start` · `pnpm db:stop` · `pnpm changeset` · `pnpm rename`

## Rules

- No code comments. Put decisions in `docs/adr` (ADR 0002). `pnpm check:comments` must pass.
- Deep modules: small interface, real work behind it. Delete pass-throughs (ADR 0009).
- Build features as tracer bullets: contract, repository, handler, page, e2e, in that order (Notes is the reference).
- `pnpm typecheck` also runs the Effect language service, and its suggestions fail too. Fix the code; do not lower a rule in `packages/tsconfig/base.json` to pass (ADR 0021).
- Tests cross the same interface callers use (`HttpApiTest` for handlers, Playwright for pages).
- Every page passes axe in light and dark, and no CSP violations (ADR 0010, 0004).
- Add a changeset for user-visible changes.

## Library docs

Solid 2 and Effect 4 are newer than most training data. Read the doc for the layer you are changing, not all of them. pnpm does not hoist these, so the paths start in the app that uses them.

- API or contract: `apps/api/node_modules/effect/AGENTS.md`. Look things up in `effect/ai-docs/` only when it points there.
- Web or UI: `apps/web/node_modules/solid-js/CHEATSHEET.md`. Solid 2 is not Solid 1 or React.
- A new interactive widget not in `@app/ui`: `apps/web/node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`.
