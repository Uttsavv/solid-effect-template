import { Api, type CurrentUserView, NoteId } from "@app/contract"
import { assert, describe, layer } from "@effect/vitest"
import { Effect, Layer } from "effect"
import { HttpServer } from "effect/http"
import { HttpApiTest } from "effect/http-api"
import { Database } from "../src/db/Database.ts"
import { user as userTable } from "../src/db/schema.ts"
import { EdgeGuardLive } from "../src/http/Edge.ts"
import { NoteListLimit, Notes } from "../src/notes/Notes.ts"
import { NotesLive } from "../src/notes/NotesHttp.ts"
import { alice, bob, SignedInAs, SignedOut, testConfig } from "./support.ts"

const client = HttpApiTest.groups(Api, ["notes"])

const asUser = (repository: Layer.Layer<Notes>, current: CurrentUserView) =>
  Layer.mergeAll(
    NotesLive.pipe(
      Layer.provide(repository),
      Layer.provideMerge(SignedInAs(current)),
      Layer.provideMerge(EdgeGuardLive),
    ),
    HttpServer.layerServices,
  )

const signedInClient = (current: CurrentUserView) =>
  Effect.flatMap(Effect.service(Notes), (notes) =>
    Effect.provide(client, asUser(Layer.succeed(Notes, notes), current)),
  )

const notesContract = (name: string, repository: Layer.Layer<Notes, unknown>) =>
  layer(repository.pipe(Layer.orDie))(`notes contract: ${name}`, (it) => {
    it.effect("creates, lists, updates and deletes a note", () =>
      Effect.gen(function* () {
        const api = yield* signedInClient(alice)
        const created = yield* api.notes.create({ payload: { title: "Hello", body: "World" } })
        assert.strictEqual(created.title, "Hello")

        const listed = yield* api.notes.list()
        assert.include(
          listed.map((n) => n.id),
          created.id,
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

    it.effect("lists newest first", () =>
      Effect.gen(function* () {
        const api = yield* signedInClient(alice)
        const first = yield* api.notes.create({ payload: { title: "first", body: "" } })
        const second = yield* api.notes.create({ payload: { title: "second", body: "" } })
        const ids = (yield* api.notes.list()).map((n) => n.id)
        assert.isBelow(ids.indexOf(second.id), ids.indexOf(first.id))
        assert.isAtMost(ids.length, NoteListLimit)
      }),
    )

    it.effect("keeps each owner's notes private", () =>
      Effect.gen(function* () {
        const asAlice = yield* signedInClient(alice)
        const asBob = yield* signedInClient(bob)
        const secret = yield* asAlice.notes.create({ payload: { title: "secret", body: "" } })

        const bobs = yield* asBob.notes.list()
        assert.notInclude(
          bobs.map((n) => n.id),
          secret.id,
        )
        const update = yield* asBob.notes
          .update({ params: { id: secret.id }, payload: { title: "pwned" } })
          .pipe(Effect.flip)
        assert.strictEqual(update._tag, "NoteNotFound")
        const remove = yield* asBob.notes.remove({ params: { id: secret.id } }).pipe(Effect.flip)
        assert.strictEqual(remove._tag, "NoteNotFound")
      }),
    )

    it.effect("rejects an empty title at the contract boundary", () =>
      Effect.gen(function* () {
        const api = yield* signedInClient(alice)
        const error = yield* api.notes
          .create({ payload: { title: " ", body: "" } })
          .pipe(Effect.flip)
        assert.strictEqual(error._tag, "SchemaError")
      }),
    )

    it.effect("reports a missing note as NoteNotFound", () =>
      Effect.gen(function* () {
        const api = yield* signedInClient(alice)
        const error = yield* api.notes
          .remove({ params: { id: NoteId.make(crypto.randomUUID()) } })
          .pipe(Effect.flip)
        assert.strictEqual(error._tag, "NoteNotFound")
      }),
    )
  })

notesContract("memory", Notes.layerMemory)

const databaseUrl = process.env.TEST_DATABASE_URL

const seedUsers = Layer.effectDiscard(
  Effect.gen(function* () {
    const { use } = yield* Database
    yield* use("test.seed", (db) =>
      db
        .insert(userTable)
        .values(
          [alice, bob].map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            emailVerified: true,
          })),
        )
        .onConflictDoNothing(),
    )
  }),
)

if (databaseUrl) {
  notesContract(
    "postgres",
    Notes.layer.pipe(
      Layer.provideMerge(seedUsers),
      Layer.provide(Database.layer),
      Layer.provide(testConfig()),
    ),
  )
} else {
  describe.skip("notes contract: postgres (set TEST_DATABASE_URL)", () => {})
}

layer(
  Layer.mergeAll(
    NotesLive.pipe(
      Layer.provide(Notes.layerMemory),
      Layer.provideMerge(SignedOut),
      Layer.provideMerge(EdgeGuardLive),
    ),
    HttpServer.layerServices,
  ),
)("notes (signed out)", (it) => {
  it.effect("returns Unauthenticated", () =>
    Effect.gen(function* () {
      const api = yield* client
      const error = yield* api.notes.list().pipe(Effect.flip)
      assert.strictEqual(error._tag, "Unauthenticated")
    }),
  )
})
