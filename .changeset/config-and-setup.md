---
"@app/api": minor
"@app/web": patch
---

Split the API settings into one config per domain, merged and validated at startup. Every setting in `.env` now reaches the production containers, an env parity test keeps the lists in sync, and `pnpm bootstrap` sets up a fresh checkout in one command. Releases no longer fail while formatting changelogs. Renovate is gone: dependencies change only by hand or through Dependabot security updates, actions are pinned to commit SHAs, and a daily audit fails on high or critical advisories.
