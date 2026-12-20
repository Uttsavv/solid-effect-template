import { Authenticated, CurrentUser, Unauthenticated } from "@app/contract"
import { Effect, Layer } from "effect"
import { Viewer } from "../auth/Viewer.ts"
import { CanonicalLog } from "./CanonicalLog.ts"

export const AuthenticatedLive = Layer.effect(
  Authenticated,
  Effect.gen(function* () {
    const viewer = yield* Viewer
    return Authenticated.of((httpEffect) =>
      Effect.gen(function* () {
        const user = yield* viewer.current
        if (!user) return yield* new Unauthenticated({ message: "Sign in required" })
        yield* CanonicalLog.annotate({ user_id: user.id })
        return yield* Effect.provideService(httpEffect, CurrentUser, user)
      }),
    )
  }),
)
