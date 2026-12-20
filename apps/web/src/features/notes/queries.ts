import type { Note } from "@app/contract"
import { query } from "@solidjs/router"
import { DateTime } from "effect"
import { api } from "../../lib/api.ts"
import { requireSignedIn } from "../auth/index.ts"

export type NoteView = {
  id: string
  title: string
  body: string
  updatedAt: string
  pending?: boolean
}

const toView = (note: Note): NoteView => ({
  id: note.id,
  title: note.title,
  body: note.body,
  updatedAt: DateTime.formatIso(note.updatedAt),
})

export const getNotes = query(
  () => requireSignedIn(api((client) => client.notes.list())).then((list) => list.map(toView)),
  "notes",
)
