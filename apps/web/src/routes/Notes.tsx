import { type Note, NoteId, NoteLimits } from "@app/contract"
import { TextField } from "@app/ui"
import { Title } from "@solidjs/meta"
import { query, revalidate } from "@solidjs/router"
import { redirect } from "@solidjs/web"
import { Button } from "@ui-sdk/solid/button"
import { DateTime } from "effect"
import { action, createMemo, createOptimisticStore, createSignal, For, Show } from "solid-js"
import { useI18n } from "../i18n/index.tsx"
import { ApiError, api } from "../lib/api.ts"
import { signOut } from "../lib/auth.ts"
import { type FieldErrors, focusFirstError, NoteForm, parseForm } from "../lib/forms.ts"

type NoteView = { id: string; title: string; body: string; updatedAt: string; pending?: boolean }

const toView = (note: Note): NoteView => ({
  id: note.id,
  title: note.title,
  body: note.body,
  updatedAt: DateTime.formatIso(note.updatedAt),
})

const signedIn = async <A,>(request: Promise<A>) => {
  try {
    return await request
  } catch (error) {
    if (error instanceof ApiError && error.tag === "Unauthenticated") throw redirect("/login")
    throw error
  }
}

const getMe = query(
  () => signedIn(api((client) => client.me.get())).then((user) => ({ name: user.name })),
  "me",
)

const getNotes = query(
  () => signedIn(api((client) => client.notes.list())).then((list) => list.map(toView)),
  "notes",
)

export default function Notes() {
  const { t } = useI18n()
  const me = createMemo(() => getMe())
  const [notes, setNotes] = createOptimisticStore<NoteView[]>(() => getNotes(), [])
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [failure, setFailure] = createSignal<string>()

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
    const parsed = parseForm(NoteForm, form)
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

  const onSignOut = async () => {
    await signOut()
    location.assign("/login")
  }

  return (
    <section class="flex flex-col gap-6">
      <Title>{t("notes.pageTitle")}</Title>
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-semibold tracking-tight">
          {t("notes.title", { name: me()?.name ?? "" })}
        </h1>
        <Button onClick={onSignOut}>{t("auth.signOut")}</Button>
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

      <ul class="flex flex-col gap-2">
        <For each={notes} fallback={<li class="text-muted-fg">{t("notes.empty")}</li>}>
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
