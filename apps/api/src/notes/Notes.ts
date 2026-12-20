import {
  type CreateNote,
  Note,
  NoteId,
  NoteNotFound,
  type UpdateNote,
  type UserId,
} from "@app/contract"
import { and, desc, eq } from "drizzle-orm"
import { Context, DateTime, Effect, Layer } from "effect"
import { Database } from "../db/Database.ts"
import { note } from "../db/schema.ts"

type Row = typeof note.$inferSelect

const toNote = (row: Row) =>
  new Note({
    id: NoteId.make(row.id),
    title: row.title,
    body: row.body,
    createdAt: DateTime.makeUnsafe(row.createdAt),
    updatedAt: DateTime.makeUnsafe(row.updatedAt),
  })

export class Notes extends Context.Service<
  Notes,
  {
    list(owner: UserId): Effect.Effect<ReadonlyArray<Note>>
    create(owner: UserId, input: CreateNote): Effect.Effect<Note>
    update(owner: UserId, id: NoteId, input: UpdateNote): Effect.Effect<Note, NoteNotFound>
    remove(owner: UserId, id: NoteId): Effect.Effect<void, NoteNotFound>
  }
>()("app/Notes") {
  static readonly layer = Layer.effect(
    Notes,
    Effect.gen(function* () {
      const { use } = yield* Database

      const list = Effect.fn("Notes.list")((owner: UserId) =>
        use("notes.list", (db) =>
          db
            .select()
            .from(note)
            .where(eq(note.userId, owner))
            .orderBy(desc(note.createdAt))
            .limit(200),
        ).pipe(
          Effect.map((rows) => rows.map(toNote)),
          Effect.orDie,
        ),
      )

      const create = Effect.fn("Notes.create")((owner: UserId, input: CreateNote) =>
        use("notes.create", (db) =>
          db
            .insert(note)
            .values({ userId: owner, title: input.title, body: input.body })
            .returning(),
        ).pipe(
          Effect.map((rows) => toNote(rows[0]!)),
          Effect.orDie,
        ),
      )

      const update = Effect.fn("Notes.update")(function* (
        owner: UserId,
        id: NoteId,
        input: UpdateNote,
      ) {
        const rows = yield* use("notes.update", (db) =>
          db
            .update(note)
            .set({
              ...(input.title !== undefined ? { title: input.title } : {}),
              ...(input.body !== undefined ? { body: input.body } : {}),
              updatedAt: new Date(),
            })
            .where(and(eq(note.id, id), eq(note.userId, owner)))
            .returning(),
        ).pipe(Effect.orDie)
        const row = rows[0]
        if (!row) return yield* new NoteNotFound({ id })
        return toNote(row)
      })

      const remove = Effect.fn("Notes.remove")(function* (owner: UserId, id: NoteId) {
        const rows = yield* use("notes.remove", (db) =>
          db
            .delete(note)
            .where(and(eq(note.id, id), eq(note.userId, owner)))
            .returning({ id: note.id }),
        ).pipe(Effect.orDie)
        if (rows.length === 0) return yield* new NoteNotFound({ id })
      })

      return Notes.of({ list, create, update, remove })
    }),
  )

  static readonly layerMemory = Layer.sync(Notes, () => {
    const store = new Map<string, { owner: UserId; note: Note }>()
    const now = () => DateTime.makeUnsafe(new Date())
    return Notes.of({
      list: (owner) =>
        Effect.sync(() => [...store.values()].filter((e) => e.owner === owner).map((e) => e.note)),
      create: (owner, input) =>
        Effect.sync(() => {
          const n = new Note({
            id: NoteId.make(crypto.randomUUID()),
            title: input.title,
            body: input.body,
            createdAt: now(),
            updatedAt: now(),
          })
          store.set(n.id, { owner, note: n })
          return n
        }),
      update: (owner, id, input) => {
        const entry = store.get(id)
        if (!entry || entry.owner !== owner) return Effect.fail(new NoteNotFound({ id }))
        const n = new Note({ ...entry.note, ...stripUndefined(input), updatedAt: now() })
        store.set(id, { owner, note: n })
        return Effect.succeed(n)
      },
      remove: (owner, id) => {
        const entry = store.get(id)
        if (!entry || entry.owner !== owner) return Effect.fail(new NoteNotFound({ id }))
        store.delete(id)
        return Effect.void
      },
    })
  })
}

const stripUndefined = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as {
    [K in keyof T]-?: Exclude<T[K], undefined>
  }
