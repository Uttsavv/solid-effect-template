# 0008. Deployment topology

Status: Accepted
Date: 2026-12-20

## Decision

```
browser ──► Caddy :443 ──► /api/*  ──► api :3000 (Effect, Better Auth) ──► Postgres
                       └──► else    ──► web :3001 (Solid SSR) ──► api (SSR data, internal)
```

- The API is bundled by esbuild into one file; its image holds only `dist/`
  and the SQL migrations.
- The web build bundles its server (`ssr.noExternal`) and emits
  `dist/server/node.js`, which serves hashed assets as immutable and
  precompressed. Its image holds only `dist/`.
- During SSR the web server calls the API on the internal network
  (`API_INTERNAL_URL`) and forwards the visitor's cookie.
- Caddy terminates TLS (local CA for `localhost`, ACME for a domain), keeps
  certificates in the `caddy_data` volume, compresses, and replaces
  `X-Forwarded-For` with the connecting client's address. It trusts no
  upstream proxy; add `trusted_proxies` only behind a load balancer you run.
- Postgres has no published port; only the compose network reaches it.
- `/api/health` is liveness and touches nothing. `/api/ready` checks Postgres
  with a 2 second timeout. The web image's health check hits `/healthz`, so it
  does not fail when the API does. The web server drains on SIGTERM, and
  compose gives both apps 25 seconds before SIGKILL. CI starts the built
  images with compose and checks health, readiness and CSP through Caddy.
