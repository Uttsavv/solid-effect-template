import { Api, CurrentUser } from "@app/contract"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Viewer } from "../auth/Viewer.ts"
import { AppConfig } from "../Config.ts"
import { FeatureFlags } from "../flags/FeatureFlags.ts"
import { Notes } from "../notes/Notes.ts"
import { CanonicalLog } from "./CanonicalLog.ts"

export const SystemLive = HttpApiBuilder.group(
  Api,
  "system",
  Effect.fn(function* (handlers) {
    const config = yield* AppConfig
    return handlers.handleAll({
      health: () => Effect.succeed({ status: "ok" as const, version: config.version }),
    })
  }),
)

export const MeLive = HttpApiBuilder.group(Api, "me", (handlers) =>
  Effect.succeed(handlers.handleAll({ get: () => Effect.service(CurrentUser) })),
)

export const NotesLive = HttpApiBuilder.group(
  Api,
  "notes",
  Effect.fn(function* (handlers) {
    const notes = yield* Notes
    return handlers.handleAll({
      list: () => Effect.flatMap(Effect.service(CurrentUser), (user) => notes.list(user.id)),
      create: ({ payload }) =>
        Effect.flatMap(Effect.service(CurrentUser), (user) => notes.create(user.id, payload)),
      update: ({ params, payload }) =>
        Effect.flatMap(Effect.service(CurrentUser), (user) =>
          notes.update(user.id, params.id, payload),
        ),
      remove: ({ params }) =>
        Effect.flatMap(Effect.service(CurrentUser), (user) => notes.remove(user.id, params.id)),
    })
  }),
)

export const FeaturesLive = HttpApiBuilder.group(
  Api,
  "features",
  Effect.fn(function* (handlers) {
    const flags = yield* FeatureFlags
    const viewer = yield* Viewer
    return handlers.handleAll({
      flags: () => Effect.flatMap(viewer.current, (user) => flags.evaluate({ userId: user?.id })),
      track: ({ payload }) =>
        Effect.gen(function* () {
          const user = yield* viewer.current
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
