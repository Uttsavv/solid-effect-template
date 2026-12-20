import { Api, CurrentUser } from "@app/contract"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { AppConfig } from "../Config.ts"
import { Notes } from "../notes/Notes.ts"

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
