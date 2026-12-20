import { TextField } from "@app/ui"
import { Title } from "@solidjs/meta"
import { useNavigate } from "@solidjs/router"
import { Button } from "@ui-sdk/solid/button"
import { createSignal, For, Show } from "solid-js"
import type { z } from "zod"
import { type FieldErrors, focusFirstError, parseForm } from "../lib/forms.ts"

type Field = {
  name: string
  label: string
  type?: "text" | "email" | "password"
  autocomplete: string
}

export function AuthForm<S extends z.ZodType>(props: {
  title: string
  submitLabel: string
  schema: S
  fields: ReadonlyArray<Field>
  submit: (data: z.output<S>) => Promise<{ ok: true } | { ok: false; message: string }>
  footer: { text: string; href: string; link: string }
}) {
  const navigate = useNavigate()
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [busy, setBusy] = createSignal(false)

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const parsed = parseForm(props.schema, form)
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return focusFirstError(form, parsed.errors)
    }
    setErrors({})
    setBusy(true)
    const result = await props.submit(parsed.data).finally(() => setBusy(false))
    if (!result.ok) return setErrors({ form: result.message })
    navigate("/notes")
  }

  return (
    <section class="mx-auto flex w-full max-w-sm flex-col gap-6">
      <Title>{props.title}</Title>
      <h1 class="text-2xl font-semibold tracking-tight">{props.title}</h1>
      <form
        method="post"
        class="flex flex-col gap-4"
        onSubmit={onSubmit}
        aria-busy={busy() ? "true" : "false"}
        novalidate
      >
        <For each={props.fields}>
          {(field) => (
            <TextField
              name={field.name}
              label={field.label}
              type={field.type ?? "text"}
              autocomplete={field.autocomplete}
              error={errors()[field.name]}
              required
            />
          )}
        </For>
        <Show when={errors().form}>
          {(message) => (
            <p role="alert" class="text-sm text-destructive">
              {message()}
            </p>
          )}
        </Show>
        <Button type="submit" data-variant="solid" disabled={busy()}>
          {props.submitLabel}
        </Button>
      </form>
      <p class="text-sm text-muted-fg">
        {props.footer.text}{" "}
        <a href={props.footer.href} class="text-primary underline">
          {props.footer.link}
        </a>
      </p>
    </section>
  )
}
