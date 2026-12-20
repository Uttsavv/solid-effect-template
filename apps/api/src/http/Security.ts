import { Effect, Layer } from "effect"
import { HttpMiddleware, HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http"
import { RateLimiter } from "effect/persistence"
import { AppConfig } from "../Config.ts"
import { CanonicalLog } from "./CanonicalLog.ts"
import { clientIp } from "./ClientIp.ts"

export const SecurityHeaders = HttpRouter.middleware(
  Effect.gen(function* () {
    const config = yield* AppConfig
    const headers: Record<string, string> = {
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "cross-origin-opener-policy": "same-origin",
      "cross-origin-resource-policy": "same-origin",
      "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
      "cache-control": "no-store",
      ...(config.env === "production" ? { "strict-transport-security": "max-age=31536000" } : {}),
    }
    const apiCsp = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'"
    return (httpEffect) =>
      Effect.gen(function* () {
        const req = yield* HttpServerRequest.HttpServerRequest
        const res = yield* httpEffect
        const isDocs = req.url.startsWith("/api/docs")
        return HttpServerResponse.setHeaders(
          res,
          isDocs ? headers : { ...headers, "content-security-policy": apiCsp },
        )
      })
  }),
  { global: true },
)

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"])

export const OriginCheck = HttpRouter.middleware(
  Effect.gen(function* () {
    const config = yield* AppConfig
    const trusted = new Set(config.trustedOrigins.map((o) => new URL(o).origin))
    return (httpEffect) =>
      Effect.gen(function* () {
        const req = yield* HttpServerRequest.HttpServerRequest
        if (SAFE_METHODS.has(req.method) || req.url.startsWith("/api/auth/")) {
          return yield* httpEffect
        }
        const origin = req.headers.origin
        const site = req.headers["sec-fetch-site"]
        const allowed =
          (origin !== undefined && trusted.has(origin)) ||
          (origin === undefined && (site === "same-origin" || site === undefined))
        if (!allowed) {
          yield* CanonicalLog.annotate({ blocked: "origin", origin })
          return HttpServerResponse.jsonUnsafe(
            { _tag: "Forbidden", message: "Cross-origin request blocked" },
            { status: 403 },
          )
        }
        return yield* httpEffect
      })
  }),
  { global: true },
)

export const RateLimit = HttpRouter.middleware(
  Effect.gen(function* () {
    const config = yield* AppConfig
    const limiter = yield* RateLimiter.RateLimiter
    const limit = HttpMiddleware.rateLimit({
      limiter,
      limit: config.rateLimit.limit,
      window: `${config.rateLimit.windowSeconds} seconds`,
      key: (req) => `api:${clientIp(req, config.trustProxy)}`,
      exceededResponse: () =>
        HttpServerResponse.jsonUnsafe(
          { _tag: "TooManyRequests", message: "Slow down" },
          { status: 429 },
        ),
    })
    return (httpEffect) =>
      limit(httpEffect).pipe(
        Effect.catchTag("RateLimiterError", (error) =>
          Effect.logWarning("rate limiter unavailable, failing open", error).pipe(
            Effect.andThen(httpEffect),
          ),
        ),
      )
  }),
  { global: true },
).pipe(Layer.provide(RateLimiter.layer), Layer.provide(RateLimiter.layerStoreMemory))

export const NotFoundRoute = HttpRouter.add(
  "*",
  "*",
  HttpServerResponse.jsonUnsafe({ _tag: "NotFound", message: "Not found" }, { status: 404 }),
)
