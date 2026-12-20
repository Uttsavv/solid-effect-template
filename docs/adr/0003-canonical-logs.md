# 0003. Canonical log lines and tracing

Status: Accepted, amended by [0014](0014-review-hardening.md)
Date: 2026-12-20

## Context

Many small log lines per request are hard to query and expensive to store.

## Decision

- The API emits exactly one wide event per request, `canonical-log-line`,
  when the request finishes (`apps/api/src/http/CanonicalLog.ts`). It carries
  request id, method, path, status, duration, client IP, user agent, the user
  id once authenticated, the trace id when tracing is on, and the error cause
  for failures. Level follows status: info, warning for 4xx, error for 5xx.
- Code adds fields with `CanonicalLog.annotate({...})` instead of logging.
- Effect's default per-request logger is disabled to avoid duplicates.
- Production logs are JSON lines; development logs are pretty-printed.
- Tracing is off unless `OTEL_EXPORTER_OTLP_ENDPOINT` is set; then spans and
  logs export over OTLP/HTTP. `Effect.fn("name")` and `Database.use` create
  spans automatically. `docker compose --profile observability up` starts
  Jaeger on :16686.
- `x-request-id` is accepted from the proxy when well formed and echoed back.

## Consequences

Dashboards and alerts query one event type. Without an OTLP endpoint the
`trace_id` field is absent.
