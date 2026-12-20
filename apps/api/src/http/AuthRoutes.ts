import { TooManyRequests } from "@app/contract"
import { Data, Effect, Option } from "effect"
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http"
import { RateLimiter } from "effect/persistence"
import { Auth } from "../auth/Auth.ts"
import { HttpConfig } from "../config/Http.ts"
import { CanonicalLog } from "./CanonicalLog.ts"
import { clientIp } from "./ClientIp.ts"
import { json } from "./Edge.ts"

class AuthHandlerError extends Data.TaggedError("AuthHandlerError")<{ cause: unknown }> {}

const SIGN_IN = "/api/auth/sign-in/email"
const ACCOUNT_LIMIT = { limit: 10, window: "15 minutes" } as const

const emailOf = (body: ArrayBuffer) => {
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(body))
    const email = (parsed as { email?: unknown } | null)?.email
    return typeof email === "string" ? email.trim().toLowerCase() : undefined
  } catch {
    return undefined
  }
}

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
            const exceeded = yield* limiter
              .consume({ ...ACCOUNT_LIMIT, key: `sign-in:${email}`, onExceeded: "fail" })
              .pipe(
                Effect.as(false),
                Effect.catchTag("RateLimiterError", (error) =>
                  Effect.succeed(error.reason._tag === "RateLimitExceeded"),
                ),
              )
            if (exceeded) {
              yield* CanonicalLog.annotate({ blocked: "account-rate-limit" })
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
