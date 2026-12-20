import {
  EdgeGuard,
  Forbidden,
  RouteNotFound,
  ServiceUnavailable,
  TooManyRequests,
} from "@app/contract"
import { ByteSize, Cause, Effect, Exit, Layer, Option, Schema } from "effect"
import {
  HttpIncomingMessage,
  HttpMiddleware,
  HttpRouter,
  HttpServerError,
  HttpServerRequest,
  HttpServerResponse,
} from "effect/http"
import { RateLimiter } from "effect/persistence"
import type * as Types from "effect/Types"
import { HttpConfig } from "../config/Http.ts"
import { CanonicalLog, CanonicalLogFields, describeFailure } from "./CanonicalLog.ts"
import { clientIp } from "./ClientIp.ts"

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"])
const REQUEST_ID = /^[\w-]{8,128}$/

const API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"
const DOCS_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data: https://fonts.scalar.com",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ")

export const json = <S extends Schema.Top>(schema: S, value: S["Type"], status: number) =>
  HttpServerResponse.jsonUnsafe(Schema.encodeSync(schema as never)(value as never), { status })

const pathOf = (req: HttpServerRequest.HttpServerRequest) => new URL(req.url, "http://x").pathname

export const EdgeMiddleware = HttpRouter.middleware(
  Effect.gen(function* () {
    const config = yield* HttpConfig
    const limiter = yield* RateLimiter.RateLimiter
    const trusted = new Set(config.trustedOrigins)
    const maxBodySize = ByteSize.bytes(config.maxBodyBytes)
    const baseHeaders: Record<string, string> = {
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "cross-origin-opener-policy": "same-origin",
      "cross-origin-resource-policy": "same-origin",
      "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
      "cache-control": "no-store",
      ...(config.secureTransport
        ? { "strict-transport-security": "max-age=31536000; includeSubDomains" }
        : {}),
    }

    const originAllowed = (req: HttpServerRequest.HttpServerRequest) => {
      if (SAFE_METHODS.has(req.method) || pathOf(req).startsWith("/api/auth/")) return true
      const origin = req.headers.origin
      const site = req.headers["sec-fetch-site"]
      if (origin !== undefined) return trusted.has(origin)
      return site === "same-origin" || site === undefined
    }

    const rateLimited = HttpMiddleware.rateLimit({
      limiter,
      limit: config.rateLimit.limit,
      window: `${config.rateLimit.windowSeconds} seconds`,
      key: (req) => `api:${clientIp(req, config)}`,
      exceededResponse: () =>
        json(TooManyRequests, new TooManyRequests({ message: "Slow down" }), 429),
    })

    const guard = <E, R>(
      req: HttpServerRequest.HttpServerRequest,
      app: Effect.Effect<HttpServerResponse.HttpServerResponse, E, R>,
    ) =>
      Effect.gen(function* () {
        if (!originAllowed(req)) {
          yield* CanonicalLog.annotate({ blocked: "origin", origin: req.headers.origin })
          return json(Forbidden, new Forbidden({ message: "Cross-origin request blocked" }), 403)
        }
        return yield* rateLimited(app).pipe(
          Effect.catchTag("RateLimiterError", (error) =>
            pathOf(req).startsWith("/api/auth/")
              ? Effect.logError("rate limiter unavailable, failing closed", error).pipe(
                  Effect.as(
                    json(
                      ServiceUnavailable,
                      new ServiceUnavailable({ message: "Try again shortly" }),
                      503,
                    ),
                  ),
                )
              : Effect.logWarning("rate limiter unavailable, failing open", error).pipe(
                  Effect.andThen(app),
                ),
          ),
        )
      })

    return (
      app: Effect.Effect<HttpServerResponse.HttpServerResponse, Types.unhandled>,
    ): Effect.Effect<
      HttpServerResponse.HttpServerResponse,
      Types.unhandled,
      HttpServerRequest.HttpServerRequest
    > =>
      Effect.gen(function* () {
        const req = yield* HttpServerRequest.HttpServerRequest
        const start = performance.now()
        const incoming = req.headers["x-request-id"]
        const requestId = incoming && REQUEST_ID.test(incoming) ? incoming : crypto.randomUUID()
        const fields: Record<string, unknown> = {}
        const span = yield* Effect.option(Effect.currentParentSpan)
        const path = pathOf(req)

        const exit = yield* guard(req, app).pipe(
          Effect.provideService(CanonicalLogFields, fields),
          Effect.provideService(HttpIncomingMessage.MaxBodySize, maxBodySize),
          Effect.exit,
        )
        const [response, cause] = Exit.isSuccess(exit)
          ? [exit.value, undefined]
          : yield* HttpServerError.causeResponse(exit.cause)

        const status = response.status
        const failed = status >= 500 && cause !== undefined && !Cause.hasInterruptsOnly(cause)
        const line = {
          event: "canonical-log-line",
          request_id: requestId,
          ...(Option.isSome(span) ? { trace_id: span.value.traceId } : {}),
          http_method: req.method,
          http_path: path,
          http_status: status,
          duration_ms: Math.round((performance.now() - start) * 100) / 100,
          client_ip: clientIp(req, config),
          user_agent: req.headers["user-agent"],
          ...fields,
          ...(failed ? { error: describeFailure(cause) } : {}),
        }
        const log =
          status >= 500 ? Effect.logError : status >= 400 ? Effect.logWarning : Effect.logInfo
        yield* log("request").pipe(Effect.annotateLogs(line))

        return HttpServerResponse.setHeaders(response, {
          ...baseHeaders,
          "content-security-policy": path.startsWith("/api/docs") ? DOCS_CSP : API_CSP,
          "x-request-id": requestId,
        })
      })
  }),
  { global: true },
)

export const RateLimiterLive = RateLimiter.layer.pipe(Layer.provide(RateLimiter.layerStoreMemory))

export const EdgeGuardLive = Layer.succeed(EdgeGuard, (httpEffect) => httpEffect)

export const NotFoundRoute = HttpRouter.add(
  "*",
  "*",
  Effect.sync(() => json(RouteNotFound, new RouteNotFound({ message: "Not found" }), 404)),
)
