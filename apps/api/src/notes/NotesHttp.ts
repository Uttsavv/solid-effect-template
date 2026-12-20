import { Api, CurrentUser } from "@app/contract"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Notes } from "./Notes.ts"

export const NotesLive = HttpApiBuilder.group(
  Api,
  "notes",
  Effect.fn(function* (handlers) {
    const notes = yield* Notes
    const owner = Effect.map(Effect.service(CurrentUser), (user) => user.id)
    return handlers.handleAll({
      list: () => Effect.flatMap(owner, notes.list),
      create: ({ payload }) => Effect.flatMap(owner, (id) => notes.create(id, payload)),
      update: ({ params, payload }) =>
        Effect.flatMap(owner, (id) => notes.update(id, params.id, payload)),
      remove: ({ params }) => Effect.flatMap(owner, (id) => notes.remove(id, params.id)),
    })
  }),
)
