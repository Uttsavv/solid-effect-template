# 0002. No code comments

Status: Accepted
Date: 2026-12-20

## Context

Comments rot. They repeat the code (tautology), describe code that has since
changed (stale), or excuse a shortcut so it survives review and gets copied
(excuse). The few that matter record a decision, and decisions deserve a place
where they are found, reviewed and superseded on purpose.

## Decision

- No comments in TypeScript or JavaScript source. Names, types and tests carry
  the meaning; decisions go in `docs/adr`.
- Tool directives are allowed: `biome-ignore`, `@ts-expect-error`, triple-slash
  references and `__PURE__` annotations.
- Generated files (`solid-env.d.ts`, `drizzle/`) are exempt.
- `pnpm check:comments` enforces this with a ratchet: `.comment-baseline.json`
  records how many comments each file may still have. A file may never go
  above its baseline, and `pnpm comments:ratchet` lowers the baseline after a
  cleanup. This template starts at zero.
- `/delete-comment` (in `.claude/skills`) runs the cleanup: classify each
  comment as tautology, stale, excuse or decision record, delete it, file an
  issue for each excuse, and move decision records here.

## Consequences

Contributors need a reflex for "where does this explanation go": a better
name, a test, or an ADR. Shortcuts become visible as issues instead of hiding
as `// TODO`.
