import { Authenticated, CurrentUser, CurrentUserView, Unauthenticated, UserId } from "@app/contract"
import { Effect, Layer } from "effect"
import { HttpServerRequest } from "effect/http"
import { Auth } from "../auth/Auth.ts"
import { CanonicalLog } from "./CanonicalLog.ts"

export const AuthenticatedLive = Layer.effect(
  Authenticated,
  Effect.gen(function* () {
    const auth = yield* Auth
    return Authenticated.of((httpEffect) =>
      Effect.gen(function* () {
        const req = yield* HttpServerRequest.HttpServerRequest
        const session = yield* Effect.tryPromise(() =>
          auth.api.getSession({ headers: new Headers(req.headers as Record<string, string>) }),
        ).pipe(Effect.withSpan("auth.getSession"), Effect.orDie)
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
        return yield* Effect.provideService(httpEffect, CurrentUser, user)
      }),
    )
  }),
)
