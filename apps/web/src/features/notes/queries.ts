import type { Note, NoteId } from "@app/contract"
import { query } from "@solidjs/router"
import { api } from "../../lib/api.ts"
import { getCurrentUser, requireSignedIn } from "../auth/index.ts"

export type NoteView = {
  id: NoteId | `pending-${string}`
  title: string
  body: string
  pending?: boolean
}

const toView = (note: Note): NoteView => ({ id: note.id, title: note.title, body: note.body })

export const getNotes = query(
  () => requireSignedIn(api((client) => client.notes.list())).then((list) => list.map(toView)),
  "notes",
)

export const preloadNotes = () => {
  for (const pending of [getCurrentUser(), getNotes()]) pending.catch(() => undefined)
}
