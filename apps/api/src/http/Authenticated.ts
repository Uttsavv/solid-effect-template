import { Authenticated, CurrentUser, Unauthenticated } from "@app/contract"
import { Effect, Layer } from "effect"
import { HttpServerRequest, HttpServerResponse } from "effect/http"
import { Viewer } from "../auth/Viewer.ts"
import { CanonicalLog } from "./CanonicalLog.ts"

export const AuthenticatedLive = Layer.effect(
  Authenticated,
  Effect.gen(function* () {
    const viewer = yield* Viewer
    return Authenticated.of((httpEffect) =>
      Effect.gen(function* () {
        const { user, refreshed } = yield* viewer.session(
          yield* HttpServerRequest.HttpServerRequest,
        )
        if (!user) return yield* new Unauthenticated({ message: "Sign in required" })
        yield* CanonicalLog.annotate({ user_id: user.id })
        const response = yield* Effect.provideService(httpEffect, CurrentUser, user)
        return HttpServerResponse.mergeCookies(response, refreshed)
      }),
    )
  }),
)
