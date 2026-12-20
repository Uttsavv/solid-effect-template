import { Cause, Context, Effect, Exit, Option } from "effect"
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http"
import { AppConfig } from "../Config.ts"
import { clientIp } from "./ClientIp.ts"

export const CanonicalLogFields = Context.Reference<Record<string, unknown> | undefined>(
  "app/CanonicalLogFields",
  { defaultValue: () => undefined },
)

export const CanonicalLog = {
  annotate: (fields: Record<string, unknown>) =>
    Effect.map(Effect.service(CanonicalLogFields), (target) => {
      if (target) Object.assign(target, fields)
    }),
}

export const CanonicalLogMiddleware = HttpRouter.middleware(
  Effect.gen(function* () {
    const config = yield* AppConfig
    return (httpEffect) =>
      Effect.gen(function* () {
        const req = yield* HttpServerRequest.HttpServerRequest
        const start = performance.now()
        const incoming = req.headers["x-request-id"]
        const requestId =
          incoming && /^[\w-]{8,128}$/.test(incoming) ? incoming : crypto.randomUUID()
        const fields: Record<string, unknown> = {}
        const span = yield* Effect.option(Effect.currentParentSpan)

        return yield* httpEffect.pipe(
          Effect.provideService(CanonicalLogFields, fields),
          Effect.map(HttpServerResponse.setHeader("x-request-id", requestId)),
          Effect.onExit((exit) => {
            const status = Exit.isSuccess(exit) ? exit.value.status : 500
            const line = {
              event: "canonical-log-line",
              request_id: requestId,
              ...(Option.isSome(span) ? { trace_id: span.value.traceId } : {}),
              http_method: req.method,
              http_path: new URL(req.url, "http://x").pathname,
              http_status: status,
              duration_ms: Math.round((performance.now() - start) * 100) / 100,
              client_ip: clientIp(req, config.trustProxy),
              user_agent: req.headers["user-agent"],
              ...fields,
              ...(Exit.isFailure(exit) && !Cause.hasInterruptsOnly(exit.cause)
                ? { error: Cause.pretty(exit.cause) }
                : {}),
            }
            const log =
              status >= 500 ? Effect.logError : status >= 400 ? Effect.logWarning : Effect.logInfo
            return log("request").pipe(Effect.annotateLogs(line))
          }),
        )
      })
  }),
  { global: true },
)
