import { NoteId, NoteLimits } from "@app/contract"
import { TextField } from "@app/ui"
import { revalidate } from "@solidjs/router"
import { Button } from "@ui-sdk/solid/button"
import { action, createMemo, createOptimisticStore, createSignal, For, Show } from "solid-js"
import { useI18n } from "../../i18n/index.tsx"
import { api } from "../../lib/api.ts"
import { Feature, useFlag } from "../../lib/flags.tsx"
import { type FieldErrors, focusFirstError, parseForm } from "../../lib/forms.ts"
import { getCurrentUser, signOutAndLeave } from "../auth/index.ts"
import { NoteSearch } from "./NoteSearch.tsx"
import { getNotes, type NoteView } from "./queries.ts"
import { NoteFields } from "./schemas.ts"

export function NotesBoard() {
  const { t } = useI18n()
  const me = createMemo(() => getCurrentUser())
  const [notes, setNotes] = createOptimisticStore<NoteView[]>(() => getNotes(), [])
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [failure, setFailure] = createSignal<string>()
  const [search, setSearch] = createSignal("")
  const layout = useFlag("notesLayout")
  const visible = createMemo(() => {
    const needle = search().trim().toLowerCase()
    if (!needle) return notes
    return notes.filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))
  })

  const addNote = action(function* (input: { title: string; body: string }) {
    setNotes((draft) => {
      draft.unshift({ id: `pending-${Date.now()}`, ...input, updatedAt: "", pending: true })
    })
    yield api((client) => client.notes.create({ payload: input }))
    yield revalidate(getNotes.key)
  })

  const removeNote = action(function* (id: string) {
    setNotes((draft) => draft.filter((note) => note.id !== id))
    yield api((client) => client.notes.remove({ params: { id: NoteId.make(id) } }))
    yield revalidate(getNotes.key)
  })

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const parsed = parseForm(NoteFields, form)
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return focusFirstError(form, parsed.errors)
    }
    setErrors({})
    setFailure(undefined)
    try {
      await addNote(parsed.data)
      form.reset()
    } catch {
      setFailure(t("notes.saveFailed"))
    }
  }

  const onDelete = async (id: string) => {
    setFailure(undefined)
    try {
      await removeNote(id)
    } catch {
      setFailure(t("notes.deleteFailed"))
    }
  }

  return (
    <section class="flex flex-col gap-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold tracking-tight">
          {t("notes.title", { name: me()?.name ?? "" })}
        </h1>
        <Button onClick={signOutAndLeave}>{t("auth.signOut")}</Button>
      </div>

      <form
        method="post"
        class="flex flex-col gap-3 rounded-lg border border-border p-4"
        onSubmit={onSubmit}
        novalidate
      >
        <TextField
          name="title"
          label={t("notes.titleLabel")}
          error={errors().title}
          maxLength={NoteLimits.titleMax}
          required
        />
        <TextField
          name="body"
          label={t("notes.bodyLabel")}
          error={errors().body}
          maxLength={NoteLimits.bodyMax}
          multiline
        />
        <Button type="submit" data-variant="solid">
          {t("notes.add")}
        </Button>
      </form>

      <Show when={failure()}>
        {(message) => (
          <p role="alert" class="text-sm text-destructive">
            {message()}
          </p>
        )}
      </Show>

      <Feature flag="notesSearch">
        <NoteSearch onSearch={setSearch} />
      </Feature>

      <ul
        class={
          layout() === "grid" ? "grid grid-cols-1 gap-2 sm:grid-cols-2" : "flex flex-col gap-2"
        }
      >
        <For each={visible()} fallback={<li class="text-muted-fg">{t("notes.empty")}</li>}>
          {(note) => (
            <li
              class={`flex items-start justify-between gap-4 rounded-md border border-border p-3 ${note.pending ? "opacity-60" : ""}`}
            >
              <div class="min-w-0">
                <p class="font-medium">{note.title}</p>
                <Show when={note.body}>
                  <p class="text-sm whitespace-pre-wrap text-muted-fg">{note.body}</p>
                </Show>
              </div>
              <Show when={!note.pending}>
                <Button
                  aria-label={t("notes.delete", { title: note.title })}
                  onClick={() => onDelete(note.id)}
                >
                  {t("app.delete")}
                </Button>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </section>
  )
}
