import { Authenticated, CurrentUser, CurrentUserView, Unauthenticated, UserId } from "@app/contract"
import { Data, Effect, Layer } from "effect"
import { Cookies, HttpServerRequest, HttpServerResponse } from "effect/http"
import { Auth } from "../auth/Auth.ts"
import { CanonicalLog } from "./CanonicalLog.ts"

class SessionLookupError extends Data.TaggedError("SessionLookupError")<{ cause: unknown }> {}

export const AuthenticatedLive = Layer.effect(
  Authenticated,
  Effect.gen(function* () {
    const auth = yield* Auth
    return Authenticated.of((httpEffect) =>
      Effect.gen(function* () {
        const req = yield* HttpServerRequest.HttpServerRequest
        const { headers, response: session } = yield* Effect.tryPromise({
          try: () =>
            auth.api.getSession({
              headers: new Headers(req.headers as Record<string, string>),
              returnHeaders: true,
            }),
          catch: (cause) => new SessionLookupError({ cause }),
        }).pipe(Effect.withSpan("auth.getSession"), Effect.orDie)
        const refreshed = Cookies.fromSetCookie(headers.getSetCookie())
        if (!session) {
          return yield* new Unauthenticated({ message: "Sign in required" })
        }
        yield* CanonicalLog.annotate({ user_id: session.user.id })
        const user = new CurrentUserView({
          id: UserId.make(session.user.id),
          email: session.user.email,
          name: session.user.name,
          emailVerified: session.user.emailVerified,
        })
        const response = yield* Effect.provideService(httpEffect, CurrentUser, user)
        return HttpServerResponse.mergeCookies(response, refreshed)
      }),
    )
  }),
)
