import { type CurrentUserView, CurrentUserView as User, UserId } from "@app/contract"
import { Context, Data, Effect, Layer } from "effect"
import { Cookies, type HttpServerRequest } from "effect/http"
import { Auth } from "./Auth.ts"

class SessionLookupError extends Data.TaggedError("SessionLookupError")<{ cause: unknown }> {}

type Request = HttpServerRequest.HttpServerRequest

type Session = {
  readonly user: CurrentUserView | undefined
  readonly refreshed: Cookies.Cookies
}

export class Viewer extends Context.Service<
  Viewer,
  {
    readonly session: (request: Request) => Effect.Effect<Session>
    readonly current: (request: Request) => Effect.Effect<CurrentUserView | undefined>
  }
>()("app/Viewer") {
  static readonly layer = Layer.effect(
    Viewer,
    Effect.gen(function* () {
      const auth = yield* Auth
      const session = Effect.fn("Viewer.session")(function* (request: Request) {
        const { headers, response } = yield* Effect.tryPromise({
          try: () =>
            auth.api.getSession({
              headers: new Headers(request.headers as Record<string, string>),
              returnHeaders: true,
            }),
          catch: (cause) => new SessionLookupError({ cause }),
        }).pipe(Effect.withSpan("auth.getSession"), Effect.orDie)
        const refreshed = Cookies.fromSetCookie(headers.getSetCookie())
        if (!response) return { user: undefined, refreshed }
        const user = new User({
          id: UserId.make(response.user.id),
          email: response.user.email,
          name: response.user.name,
          emailVerified: response.user.emailVerified,
        })
        return { user, refreshed }
      })
      return Viewer.of({
        session,
        current: (request) => Effect.map(session(request), (s) => s.user),
      })
    }),
  )

  static readonly layerFixed = (user: CurrentUserView | undefined) =>
    Layer.succeed(
      Viewer,
      Viewer.of({
        session: () => Effect.succeed({ user, refreshed: Cookies.empty }),
        current: () => Effect.succeed(user),
      }),
    )
}
