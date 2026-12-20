import { CreateNote, NoteLimits } from "@app/contract"
import { Button, TextField } from "@app/ui"
import { createSignal, onSettled } from "solid-js"
import { useI18n } from "../../i18n/index.tsx"
import { type FieldErrors, focusFirstError, parseForm } from "../../lib/forms.ts"
import type { NoteView } from "./queries.ts"

export function NoteEditor(props: {
  readonly note: NoteView
  readonly onSave: (changes: CreateNote) => Promise<void>
  readonly onCancel: () => void
}) {
  const { t } = useI18n()
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [busy, setBusy] = createSignal(false)
  let form: HTMLFormElement | undefined

  onSettled(() => {
    const title = form?.elements.namedItem("title")
    if (title instanceof HTMLInputElement) title.focus()
  })

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (busy() || !form) return
    const parsed = parseForm(CreateNote, form, {
      title: t("validation.noteTitle", { max: NoteLimits.titleMax }),
      body: t("validation.noteBody", { max: NoteLimits.bodyMax }),
    })
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return focusFirstError(form, parsed.errors)
    }
    setErrors({})
    setBusy(true)
    await props.onSave(parsed.data).finally(() => setBusy(false))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault()
      props.onCancel()
    }
  }

  return (
    <form
      ref={(el) => {
        form = el
      }}
      method="post"
      class="flex w-full flex-col gap-4"
      aria-label={t("notes.editing")}
      aria-busy={busy() ? "true" : "false"}
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      novalidate
    >
      <TextField
        name="title"
        label={t("notes.titleLabel")}
        defaultValue={props.note.title}
        error={errors().title}
        maxLength={NoteLimits.titleMax}
        required
      />
      <TextField
        name="body"
        label={t("notes.bodyLabel")}
        defaultValue={props.note.body}
        error={errors().body}
        maxLength={NoteLimits.bodyMax}
        multiline
      />
      <div class="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => props.onCancel()}>
          {t("app.cancel")}
        </Button>
        <Button type="submit" variant="secondary" disabled={busy()} focusableWhenDisabled>
          {t("app.save")}
        </Button>
      </div>
    </form>
  )
}
