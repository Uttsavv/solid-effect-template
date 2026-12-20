# 0003. Canonical log lines and tracing

Status: Accepted
Date: 2026-12-20

## Context

Many small log lines per request are hard to query and expensive to store.

## Decision

- The API emits exactly one wide event per request, `canonical-log-line`,
  when the request finishes (`apps/api/src/http/CanonicalLog.ts`). It carries
  request id, method, path, status, duration, client IP, user agent, the user
  id once authenticated and the trace id when tracing is on. Level follows
  status: info, warning for 4xx, error for 5xx.
- Code adds fields with `CanonicalLog.annotate({...})` instead of logging.
- `apps/api/src/http/Edge.ts` is the only global middleware, so order is
  explicit: request id, origin check, rate limit, then the app. Failures
  become responses with `HttpServerError.causeResponse` before logging, so a
  payload that fails the contract is a 400 at WARN with every security
  header, not a 500 at ERROR.
- Only 5xx lines carry an `error` field. It holds error tags, messages and
  stack frames with any `params:` text removed, never the raw cause chain, so
  note bodies and emails stay out of logs.
- Effect's default per-request logger is disabled to avoid duplicates.
  Production logs are JSON lines; development logs are pretty-printed.
- Tracing is off unless `OTEL_EXPORTER_OTLP_ENDPOINT` is set; then spans and
  logs export over OTLP/HTTP on top of the JSON console logger.
  `Effect.fn("name")` and `Database.use` create spans automatically.
  `docker compose --profile observability up` starts Jaeger on :16686.
- Caddy sets `X-Request-Id` on every request. The web server logs one JSON
  line per request with it and forwards it, `traceparent` and `tracestate` to
  the API, so one id joins both lines. The API accepts a well-formed
  `x-request-id` and echoes it back.

## Consequences

Dashboards and alerts query one event type. 5xx lines carry less detail;
reproduce with the request id and the trace. Without an OTLP endpoint the
`trace_id` field is absent.
