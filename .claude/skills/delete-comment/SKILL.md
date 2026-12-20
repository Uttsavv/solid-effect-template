---

name: delete-comment
description: Remove code comments from this repo by classifying each one (tautology, stale, excuse, decision record), deleting it, filing issues for excuses, moving decisions into docs/adr, and lowering the comment baseline. Use when asked to clean up comments or when `pnpm check:comments` reports comments.
---

# Delete comments

Policy: docs/adr/0002-no-code-comments.md. Scope is TypeScript and JavaScript
source; tool directives (`biome-ignore`, `@ts-expect-error`, triple-slash,
`__PURE__`) stay.

1. Run `pnpm comments:report > /tmp/comments.jsonl`. Each line is
   `{file, line, text, lines}`; stderr has the totals. If the user named a
   path, keep only lines under it. Report the starting count and the
   estimated lines to be shed (the sum of `lines`).
2. Read each comment in context and classify it:
   - **Tautology**: restates what the code already says. Delete.
   - **Stale**: describes code or behaviour that no longer exists. Delete.
   - **Excuse**: justifies a shortcut, hack, TODO or known bug. Delete, and
     file one GitHub issue per excuse with the file, line, the comment text
     and what a proper fix looks like. Group duplicates into one issue.
   - **Decision record**: explains a non-obvious choice someone would
     otherwise undo. Delete, and add or extend an ADR in `docs/adr` (copy
     `0000-template.md`, next number, add it to the README table). Group
     related comments into one ADR.
     If a comment reveals that a name is unclear, rename instead of keeping it.
3. Delete with a script or careful edits, never by retyping files. Leave no
   blank-line gaps; run `pnpm format`.
4. Run `pnpm check:comments`, `pnpm typecheck` and `pnpm test`.
5. Run `pnpm comments:ratchet` so the baseline locks in the new, lower counts.
6. Summarise: counts per category, lines removed, issues filed (links), ADRs
   added or changed. Commit the code, ADRs and `.comment-baseline.json`
   together.

Do not raise a baseline to make the check pass. If a new comment seems
necessary, the explanation belongs in an ADR, a test name or a better
identifier.
