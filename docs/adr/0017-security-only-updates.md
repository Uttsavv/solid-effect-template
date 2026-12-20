# 0017. Security-only dependency updates

Status: Accepted
Date: 2026-12-20

Amends [0001](0001-stack.md) and the supply-chain section of [0004](0004-security.md).

## Context

The template shipped a Renovate config that proposed every new version and
automerged minor and patch updates. Automatic updates are a supply-chain risk in
their own right: a compromised or hijacked release reaches the codebase without
anyone choosing it. We want a dependency to change only when a person decides
to, or when a known vulnerability forces it.

## Decision

- No Renovate. `.github/dependabot.yml` sets `open-pull-requests-limit: 0` for
  npm and GitHub Actions, so Dependabot opens no version-update PRs. With
  Dependabot security updates turned on in the repository settings, it still
  opens a PR when an advisory affects a dependency.
- CI runs every day as well as on pushes and pull requests. The `security` job
  runs `pnpm audit --audit-level high` across all dependencies, development
  tools included, and fails on high or critical advisories. The `docker` job
  rebuilds both images and fails Trivy on fixable high or critical findings, so
  a new CVE in a base image or the floating `postgres` and `caddy` tags shows up
  within a day.
- GitHub Actions are pinned to full commit SHAs, with the tag as a trailing
  comment so a human can see what is pinned and Dependabot security PRs can
  update both.
- Upgrades otherwise happen by hand: bump the version in the pnpm catalog, read
  the changelog, run the full checks. pnpm's 24-hour minimum release age and
  install-script allow-list still apply.
- Container base images stay on version tags rather than digests. The images run
  `apk upgrade` at build time and Trivy fails the build on fixable findings,
  which keeps OS patches flowing without an update bot.

## Consequences

Nothing changes in the dependency tree unless someone chooses it or an advisory
demands it. The cost is drift: dependencies age until someone upgrades them, so
schedule deliberate upgrade passes. Revisit if the daily run starts failing on
advisories faster than they can be handled by hand.
