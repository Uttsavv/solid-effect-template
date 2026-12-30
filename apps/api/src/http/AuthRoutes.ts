import { TooManyRequests } from "@app/contract"
import { Data, Effect, Option, Schema } from "effect"
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http"
import { RateLimiter } from "effect/persistence"
import { Auth } from "../auth/Auth.ts"
import { HttpConfig } from "../config/Http.ts"
import { CanonicalLog } from "./CanonicalLog.ts"
import { clientIp } from "./ClientIp.ts"
import { json } from "./Edge.ts"

class AuthHandlerError extends Data.TaggedError("AuthHandlerError")<{ cause: unknown }> {}

const SIGN_IN = "/api/auth/sign-in/email"
const SIGN_IN_LIMITS = [
  { scope: "client", limit: 10, window: "15 minutes" },
  { scope: "account", limit: 100, window: "1 hour" },
] as const

const decodeSignIn = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Struct({ email: Schema.String })),
)

const emailOf = (body: ArrayBuffer) =>
  Option.match(decodeSignIn(new TextDecoder().decode(body)), {
    onNone: () => undefined,
    onSome: ({ email }) => email.trim().toLowerCase(),
  })

export const AuthRoutes = HttpRouter.use((router) =>
  Effect.gen(function* () {
    const auth = yield* Auth
    const config = yield* HttpConfig
    const limiter = yield* RateLimiter.RateLimiter
    yield* router.add("*", "/api/auth/*", (req) =>
      Effect.gen(function* () {
        yield* CanonicalLog.annotate({ route: "better-auth" })
        const hasBody = req.method !== "GET" && req.method !== "HEAD"
        const body = hasBody ? yield* req.arrayBuffer : undefined
        const path = new URL(req.url, "http://x").pathname

        if (body && req.method === "POST" && path === SIGN_IN) {
          const email = emailOf(body)
          if (email) {
            const ip = clientIp(req, config)
            const exceeded = yield* Effect.forEach(
              SIGN_IN_LIMITS,
              ({ scope, limit, window }) =>
                limiter
                  .consume({
                    limit,
                    window,
                    key: scope === "client" ? `sign-in:${email}:${ip}` : `sign-in:${email}`,
                    onExceeded: "fail",
                  })
                  .pipe(
                    Effect.as(undefined),
                    Effect.catchTag("RateLimiterError", (error) =>
                      Effect.succeed(error.reason._tag === "RateLimitExceeded" ? scope : undefined),
                    ),
                  ),
              { concurrency: 1 },
            ).pipe(Effect.map((scopes) => scopes.find((scope) => scope !== undefined)))
            if (exceeded) {
              yield* CanonicalLog.annotate({ blocked: `sign-in-${exceeded}-limit` })
              return json(
                TooManyRequests,
                new TooManyRequests({ message: "Too many sign-in attempts. Try again later." }),
                429,
              )
            }
          }
        }

        const url = Option.getOrElse(
          HttpServerRequest.toURL(req),
          () => new URL(req.url, config.publicUrl),
        )
        const headers = new Headers(req.headers as Record<string, string>)
        headers.set("x-forwarded-for", clientIp(req, config))
        const webRequest = new Request(url, {
          method: req.method,
          headers,
          ...(body ? { body } : {}),
        })
        const response = yield* Effect.tryPromise({
          try: () => auth.handler(webRequest),
          catch: (cause) => new AuthHandlerError({ cause }),
        }).pipe(Effect.withSpan("auth.handler"), Effect.orDie)
        return HttpServerResponse.fromWeb(response)
      }),
    )
  }),
)
