import {
  Api,
  Authenticated,
  CurrentUser,
  CurrentUserView,
  Unauthenticated,
  UserId,
} from "@app/contract"
import { assert, layer } from "@effect/vitest"
import { Effect, Layer } from "effect"
import { HttpServer } from "effect/http"
import { HttpApiTest } from "effect/http-api"
import { NotesLive } from "../src/http/Handlers.ts"
import { Notes } from "../src/notes/Notes.ts"

const alice = new CurrentUserView({
  id: UserId.make("user_alice"),
  email: "alice@example.com",
  name: "Alice",
  emailVerified: true,
})

const SignedInAs = (user: CurrentUserView) =>
  Layer.succeed(Authenticated, (httpEffect) => Effect.provideService(httpEffect, CurrentUser, user))

const SignedOut = Layer.succeed(Authenticated, () =>
  Effect.fail(new Unauthenticated({ message: "Sign in required" })),
)

const client = HttpApiTest.groups(Api, ["notes"])

const withAuth = (auth: Layer.Layer<Authenticated>) =>
  Layer.mergeAll(
    NotesLive.pipe(Layer.provide(Notes.layerMemory), Layer.provideMerge(auth)),
    HttpServer.layerServices,
  )

layer(withAuth(SignedInAs(alice)))("notes (signed in)", (it) => {
  it.effect("creates, lists, updates and deletes a note", () =>
    Effect.gen(function* () {
      const api = yield* client
      const created = yield* api.notes.create({ payload: { title: "Hello", body: "World" } })
      assert.strictEqual(created.title, "Hello")

      const listed = yield* api.notes.list()
      assert.deepStrictEqual(
        listed.map((n) => n.id),
        [created.id],
      )

      const updated = yield* api.notes.update({
        params: { id: created.id },
        payload: { title: "Renamed" },
      })
      assert.strictEqual(updated.title, "Renamed")
      assert.strictEqual(updated.body, "World")

      yield* api.notes.remove({ params: { id: created.id } })
      const error = yield* api.notes.remove({ params: { id: created.id } }).pipe(Effect.flip)
      assert.strictEqual(error._tag, "NoteNotFound")
    }),
  )

  it.effect("rejects an empty title at the contract boundary", () =>
    Effect.gen(function* () {
      const api = yield* client
      const error = yield* api.notes.create({ payload: { title: "", body: "" } }).pipe(Effect.flip)
      assert.notStrictEqual(error._tag, undefined)
    }),
  )
})

layer(withAuth(SignedOut))("notes (signed out)", (it) => {
  it.effect("returns Unauthenticated", () =>
    Effect.gen(function* () {
      const api = yield* client
      const error = yield* api.notes.list().pipe(Effect.flip)
      assert.strictEqual(error._tag, "Unauthenticated")
    }),
  )
})
