import { CreateNote, type NoteId, NoteLimits } from "@app/contract"
import { Button, buttonVariants, Card, CardContent, Shimmer, Skeleton, TextField } from "@app/ui"
import { revalidate } from "@solidjs/router"
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  createConfirm,
} from "@ui-sdk/solid/alert-dialog"
import {
  action,
  createMemo,
  createOptimistic,
  createOptimisticStore,
  createSignal,
  For,
  Loading,
  Show,
} from "solid-js"
import { useI18n } from "../../i18n/index.tsx"
import { api } from "../../lib/api.ts"
import { Feature, useFlag } from "../../lib/flags.tsx"
import { type FieldErrors, focusFirstError, parseForm } from "../../lib/forms.ts"
import { useHydrated } from "../../lib/hydrated.ts"
import { getCurrentUser, leaveIfSignedOut, signOutAndLeave } from "../auth/index.ts"
import { NoteEditor } from "./NoteEditor.tsx"
import { NoteSearch } from "./NoteSearch.tsx"
import { getNotes, type NoteView } from "./queries.ts"

const isSaved = (id: NoteView["id"]): id is NoteId => !id.startsWith("pending-")

const restoreDraft = (form: HTMLFormElement, draft: CreateNote) => {
  for (const [name, value] of Object.entries(draft)) {
    const field = form.elements.namedItem(name)
    if (
      (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) &&
      field.value === ""
    ) {
      field.value = value
    }
  }
}

const noteRow = "flex items-start justify-between gap-4 rounded-lg border bg-card p-4"

const PLACEHOLDER_ROWS = [0, 1, 2]

function NotesPlaceholder(props: { listClass: string; label: string }) {
  return (
    <div role="status">
      <span class="sr-only">{props.label}</span>
      <ul class={props.listClass} aria-hidden="true">
        <For each={PLACEHOLDER_ROWS}>
          {() => (
            <li class={[noteRow, "border-border"]}>
              <div class="flex min-w-0 flex-1 flex-col">
                <div class="flex h-6 items-center">
                  <Skeleton class="h-4 w-2/5" />
                </div>
                <div class="flex h-5 items-center">
                  <Skeleton class="h-3 w-4/5" />
                </div>
              </div>
              <Skeleton class="h-7 w-14" />
            </li>
          )}
        </For>
      </ul>
    </div>
  )
}

export function NotesBoard() {
  const { t } = useI18n()
  const me = createMemo(() => getCurrentUser())
  const [notes, setNotes] = createOptimisticStore<NoteView[]>(() => getNotes(), [])
  const [saving, setSaving] = createOptimistic(false)
  const [updating, setUpdating] = createOptimistic(false)
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [failure, setFailure] = createSignal<string>()
  const [status, setStatus] = createSignal("")
  const [editing, setEditing] = createSignal<NoteId>()
  const hydrated = useHydrated()
  const confirmDelete = createConfirm<{ title: string }>()
  let listHeading: HTMLHeadingElement | undefined
  let list: HTMLUListElement | undefined
  const [search, setSearch] = createSignal("")
  const layout = useFlag("notesLayout")
  const listClass = () =>
    layout() === "grid"
      ? "grid grid-cols-1 items-start gap-2 sm:grid-cols-2"
      : "flex flex-col gap-2"
  const visible = createMemo(() => {
    const needle = search().trim().toLowerCase()
    if (!needle) return notes
    return notes.filter((note) => `${note.title} ${note.body}`.toLowerCase().includes(needle))
  })

  const addNote = action(function* (input: CreateNote) {
    setSaving(true)
    setNotes((draft) => {
      draft.unshift({ id: `pending-${Date.now()}`, ...input, pending: true })
    })
    yield api((client) => client.notes.create({ payload: input }))
    yield revalidate(getNotes.key)
  })

  const updateNote = action(function* (id: NoteId, input: CreateNote) {
    setUpdating(true)
    setNotes((draft) => {
      const note = draft.find((entry) => entry.id === id)
      if (note) Object.assign(note, input)
    })
    yield api((client) => client.notes.update({ params: { id }, payload: input }))
    yield revalidate(getNotes.key)
  })

  const removeNote = action(function* (id: NoteId) {
    setNotes((draft) => draft.filter((note) => note.id !== id))
    yield api((client) => client.notes.remove({ params: { id } }))
    yield revalidate(getNotes.key)
  })

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (saving()) return
    const form = event.currentTarget as HTMLFormElement
    const parsed = parseForm(CreateNote, form, {
      title: t("validation.noteTitle", { max: NoteLimits.titleMax }),
      body: t("validation.noteBody", { max: NoteLimits.bodyMax }),
    })
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return focusFirstError(form, parsed.errors)
    }
    setErrors({})
    setFailure(undefined)
    form.reset()
    try {
      await addNote(parsed.data)
      setStatus(t("notes.added", { title: parsed.data.title }))
    } catch (error) {
      if (leaveIfSignedOut(error)) return
      restoreDraft(form, parsed.data)
      setFailure(t("notes.saveFailed"))
    }
  }

  const focusNoteActions = (id: NoteId, frames = 60) => {
    requestAnimationFrame(() => {
      const button = list?.querySelector<HTMLElement>(`[data-edit="${id}"]`)
      if (button) button.focus()
      else if (frames > 0) focusNoteActions(id, frames - 1)
    })
  }

  const closeEditor = (id: NoteId) => {
    setEditing(undefined)
    focusNoteActions(id)
  }

  const onSave = async (id: NoteId, input: CreateNote) => {
    setFailure(undefined)
    try {
      await updateNote(id, input)
      setStatus(t("notes.updated", { title: input.title }))
      closeEditor(id)
    } catch (error) {
      if (!leaveIfSignedOut(error)) setFailure(t("notes.updateFailed"))
    }
  }

  const focusAfterRemoval = (index: number) => {
    requestAnimationFrame(() => {
      const buttons = list?.querySelectorAll<HTMLElement>("[data-delete]") ?? []
      const next = buttons[Math.min(index, buttons.length - 1)]
      ;(next ?? listHeading)?.focus()
    })
  }

  const onDelete = async (note: NoteView, index: number) => {
    if (!isSaved(note.id)) return
    if (!(await confirmDelete({ title: note.title }))) return
    setFailure(undefined)
    try {
      await removeNote(note.id)
      setStatus(t("notes.deleted", { title: note.title }))
      focusAfterRemoval(index)
    } catch (error) {
      if (!leaveIfSignedOut(error)) setFailure(t("notes.deleteFailed"))
    }
  }

  return (
    <section class="flex flex-col gap-6">
      <div class="flex items-center justify-between gap-4">
        <h1 class="text-3xl font-semibold tracking-tight">
          {t("notes.title", { name: me()?.name ?? "" })}
        </h1>
        <Button variant="outline" onClick={signOutAndLeave}>
          {t("auth.signOut")}
        </Button>
      </div>

      <Card>
        <CardContent>
          <form
            method="post"
            class="flex flex-col gap-4"
            onSubmit={onSubmit}
            aria-busy={saving() ? "true" : "false"}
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
            <div class="flex justify-end">
              <Button
                type="submit"
                disabled={saving() || !hydrated()}
                focusableWhenDisabled={hydrated()}
              >
                {t("notes.add")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Show when={failure()}>
        {(message) => (
          <p role="alert" class="text-sm text-destructive">
            {message()}
          </p>
        )}
      </Show>
      <p role="status" aria-live="polite" class="sr-only">
        {status()}
      </p>
      <p role="status" aria-live="polite" class="sr-only">
        {search().trim() ? t("notes.count", { count: visible().length }) : ""}
      </p>

      <Feature flag="notesSearch">
        <NoteSearch onSearch={setSearch} />
      </Feature>

      <section aria-labelledby="notes-heading" class="flex flex-col gap-3">
        <h2
          id="notes-heading"
          ref={(el) => {
            listHeading = el
          }}
          tabindex="-1"
          class="text-lg font-semibold"
        >
          {t("notes.listLabel")}
        </h2>
        <Loading fallback={<NotesPlaceholder listClass={listClass()} label={t("app.loading")} />}>
          <ul
            ref={(el) => {
              list = el
            }}
            class={listClass()}
          >
            <For
              each={visible()}
              fallback={
                <li class="text-muted-foreground">
                  {t(notes.length > 0 ? "notes.noMatches" : "notes.empty")}
                </li>
              }
            >
              {(note, index) => (
                <li
                  class={[
                    noteRow,
                    {
                      "border-dashed border-input": !!note.pending,
                      "border-border": !note.pending,
                    },
                  ]}
                  aria-busy={note.pending ? "true" : undefined}
                >
                  <Show
                    when={editing() !== note.id}
                    fallback={
                      <NoteEditor
                        note={note}
                        busy={updating()}
                        onSave={(input) => onSave(note.id as NoteId, input)}
                        onCancel={() => closeEditor(note.id as NoteId)}
                      />
                    }
                  >
                    <div class="min-w-0">
                      <h3 class="font-medium break-words">{note.title}</h3>
                      <Show when={note.body}>
                        <p class="text-sm break-words whitespace-pre-wrap text-muted-foreground">
                          {note.body}
                        </p>
                      </Show>
                    </div>
                    <Show
                      when={!note.pending}
                      fallback={<Shimmer class="text-sm">{t("notes.saving")}</Shimmer>}
                    >
                      <div class="flex shrink-0 gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          data-edit={note.id}
                          disabled={updating()}
                          focusableWhenDisabled
                          aria-label={t("notes.edit", { title: note.title })}
                          onClick={() => isSaved(note.id) && setEditing(note.id)}
                        >
                          {t("app.edit")}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          data-delete
                          aria-label={t("notes.delete", { title: note.title })}
                          onClick={() => onDelete(note, index())}
                        >
                          {t("app.delete")}
                        </Button>
                      </div>
                    </Show>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </Loading>
      </section>

      <AlertDialog controller={confirmDelete.controller}>
        <AlertDialogBackdrop />
        <AlertDialogContent<{
          title: string
        }> class="w-[min(28rem,calc(100vw-2rem))] gap-4 rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-lg">
          {(state) => (
            <>
              <div class="flex flex-col gap-2">
                <AlertDialogTitle class="text-lg font-semibold">
                  {t("notes.confirmDelete", { title: state.payload?.title ?? "" })}
                </AlertDialogTitle>
                <AlertDialogDescription class="text-sm text-muted-foreground">
                  {t("notes.confirmDeleteBody")}
                </AlertDialogDescription>
              </div>
              <div class="mt-2 flex justify-end gap-2">
                <AlertDialogClose class={buttonVariants({ variant: "outline" })}>
                  {t("app.cancel")}
                </AlertDialogClose>
                <AlertDialogClose
                  class={buttonVariants({ variant: "destructive" })}
                  value="confirm"
                >
                  {t("app.delete")}
                </AlertDialogClose>
              </div>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
