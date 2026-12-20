import { type CurrentUserView, CurrentUserView as User, UserId } from "@app/contract"
import { Context, Effect, Layer } from "effect"
import { HttpServerRequest } from "effect/http"
import { Auth } from "./Auth.ts"

export class Viewer extends Context.Service<
  Viewer,
  {
    readonly current: Effect.Effect<
      CurrentUserView | undefined,
      never,
      HttpServerRequest.HttpServerRequest
    >
  }
>()("app/Viewer") {
  static readonly layer = Layer.effect(
    Viewer,
    Effect.gen(function* () {
      const auth = yield* Auth
      return Viewer.of({
        current: Effect.gen(function* () {
          const req = yield* HttpServerRequest.HttpServerRequest
          const session = yield* Effect.tryPromise(() =>
            auth.api.getSession({ headers: new Headers(req.headers as Record<string, string>) }),
          ).pipe(Effect.withSpan("auth.getSession"), Effect.orDie)
          if (!session) return undefined
          return new User({
            id: UserId.make(session.user.id),
            email: session.user.email,
            name: session.user.name,
            emailVerified: session.user.emailVerified,
          })
        }),
      })
    }),
  )

  static readonly layerFixed = (user: CurrentUserView | undefined) =>
    Layer.succeed(Viewer, Viewer.of({ current: Effect.succeed(user) }))
}
