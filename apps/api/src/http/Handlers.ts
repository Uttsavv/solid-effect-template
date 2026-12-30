import { Api, CurrentUser, ServiceUnavailable } from "@app/contract"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Viewer } from "../auth/Viewer.ts"
import { RuntimeConfig } from "../config/Runtime.ts"
import { Database } from "../db/Database.ts"
import { FeatureFlags } from "../flags/FeatureFlags.ts"
import { CanonicalLog } from "./CanonicalLog.ts"

export const SystemLive = HttpApiBuilder.group(
  Api,
  "system",
  Effect.fn(function* (handlers) {
    const config = yield* RuntimeConfig
    const { ping } = yield* Database
    return handlers.handleAll({
      health: () => Effect.succeed({ status: "ok" as const, version: config.version }),
      ready: () =>
        ping.pipe(
          Effect.as({ status: "ready" as const }),
          Effect.mapError(() => new ServiceUnavailable({ message: "Database unavailable" })),
        ),
    })
  }),
)

export const MeLive = HttpApiBuilder.group(Api, "me", (handlers) =>
  Effect.succeed(handlers.handleAll({ get: () => Effect.service(CurrentUser) })),
)

export const FeaturesLive = HttpApiBuilder.group(
  Api,
  "features",
  Effect.fn(function* (handlers) {
    const flags = yield* FeatureFlags
    const viewer = yield* Viewer
    return handlers.handleAll({
      flags: ({ request }) =>
        Effect.flatMap(viewer.current(request), (user) => flags.evaluate({ userId: user?.id })),
      track: Effect.fnUntraced(function* ({ payload, request }) {
        const user = yield* viewer.current(request)
        yield* CanonicalLog.annotate({ feature: payload.feature, feature_action: payload.action })
        yield* flags.track(payload, { userId: user?.id })
        yield* Effect.logInfo("feature used").pipe(
          Effect.annotateLogs({
            event: "feature-usage",
            feature: payload.feature,
            action: payload.action,
            user_id: user?.id,
          }),
        )
      }),
    })
  }),
)
