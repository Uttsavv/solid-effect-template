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

export const NoteListLimit = 200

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
            .orderBy(desc(note.createdAt), desc(note.id))
            .limit(NoteListLimit),
        ).pipe(Effect.map((rows) => rows.map(toNote))),
      )

      const create = Effect.fn("Notes.create")((owner: UserId, input: CreateNote) =>
        use("notes.create", (db) =>
          db
            .insert(note)
            .values({ userId: owner, title: input.title, body: input.body })
            .returning(),
        ).pipe(Effect.map((rows) => toNote(rows[0]!))),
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
        )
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
        )
        if (rows.length === 0) return yield* new NoteNotFound({ id })
      })

      return Notes.of({ list, create, update, remove })
    }),
  )

  static readonly layerMemory = Layer.sync(Notes, () => {
    const store = new Map<string, { owner: UserId; note: Note; seq: number }>()
    let seq = 0
    const owned = (owner: UserId, id: NoteId) =>
      Effect.suspend(() => {
        const entry = store.get(id)
        return entry && entry.owner === owner
          ? Effect.succeed(entry)
          : Effect.fail(new NoteNotFound({ id }))
      })
    return Notes.of({
      list: (owner) =>
        Effect.sync(() =>
          [...store.values()]
            .filter((e) => e.owner === owner)
            .sort((a, b) => b.seq - a.seq)
            .slice(0, NoteListLimit)
            .map((e) => e.note),
        ),
      create: (owner, input) =>
        Effect.gen(function* () {
          const now = yield* DateTime.now
          const n = new Note({
            id: NoteId.make(crypto.randomUUID()),
            title: input.title,
            body: input.body,
            createdAt: now,
            updatedAt: now,
          })
          store.set(n.id, { owner, note: n, seq: ++seq })
          return n
        }),
      update: (owner, id, input) =>
        Effect.gen(function* () {
          const entry = yield* owned(owner, id)
          const n = new Note({
            ...entry.note,
            ...stripUndefined(input),
            updatedAt: yield* DateTime.now,
          })
          store.set(id, { ...entry, note: n })
          return n
        }),
      remove: (owner, id) =>
        Effect.gen(function* () {
          yield* owned(owner, id)
          store.delete(id)
        }),
    })
  })
}

const stripUndefined = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as {
    [K in keyof T]-?: Exclude<T[K], undefined>
  }
