import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  TextField,
} from "@app/ui"
import { revalidate, useNavigate } from "@solidjs/router"
import type { Schema } from "effect"
import { createSignal, For, Show } from "solid-js"
import { type FieldErrors, focusFirstError, parseForm } from "../../lib/forms.ts"
import { useHydrated } from "../../lib/hydrated.ts"

type Field<Name extends string> = {
  name: Name
  label: string
  type?: "text" | "email" | "password"
  autocomplete: string
  description?: string
}

type Fields = Record<string, Schema.Top & { readonly DecodingServices: never }>

export function AuthForm<F extends Fields>(props: {
  title: string
  description?: string
  notice?: string | undefined
  submitLabel: string
  schema: Schema.Struct<F>
  messages: { readonly [K in keyof F]: string }
  fields: ReadonlyArray<Field<keyof F & string>>
  submit: (data: Schema.Struct<F>["Type"]) => Promise<{ ok: true } | { ok: false; message: string }>
  footer: { text: string; href: string; link: string }
}) {
  const navigate = useNavigate()
  const [errors, setErrors] = createSignal<FieldErrors>({})
  const [busy, setBusy] = createSignal(false)
  const hydrated = useHydrated()
  let alert: HTMLParagraphElement | undefined

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (busy()) return
    const form = event.currentTarget as HTMLFormElement
    const parsed = parseForm(props.schema, form, props.messages)
    if (!parsed.ok) {
      setErrors(parsed.errors)
      return focusFirstError(form, parsed.errors)
    }
    setErrors({})
    setBusy(true)
    const result = await props.submit(parsed.data).finally(() => setBusy(false))
    if (!result.ok) {
      setErrors({ form: result.message })
      requestAnimationFrame(() => alert?.focus())
      return
    }
    await revalidate()
    navigate("/notes")
  }

  return (
    <section class="mx-auto flex w-full max-w-sm flex-col gap-4 pt-2 sm:pt-8">
      <Card class="shadow-xs">
        <CardHeader>
          <CardTitle>
            <h1 class="text-xl font-semibold tracking-tight">{props.title}</h1>
          </CardTitle>
          <Show when={props.notice}>
            {(notice) => (
              <p role="status" class="text-sm font-medium text-foreground">
                {notice()}
              </p>
            )}
          </Show>
          <Show when={props.description}>
            <CardDescription>{props.description}</CardDescription>
          </Show>
        </CardHeader>
        <CardContent>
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
                  description={errors()[field.name] ? undefined : field.description}
                  error={errors()[field.name]}
                  required
                />
              )}
            </For>
            <Show when={errors().form}>
              {(message) => (
                <p
                  ref={(el) => {
                    alert = el
                  }}
                  role="alert"
                  tabindex="-1"
                  class="text-sm text-destructive"
                >
                  {message()}
                </p>
              )}
            </Show>
            <Button
              type="submit"
              size="lg"
              class="mt-1 w-full"
              disabled={busy() || !hydrated()}
              focusableWhenDisabled={hydrated()}
            >
              {props.submitLabel}
            </Button>
          </form>
        </CardContent>
      </Card>
      <p class="text-center text-sm text-muted-foreground">
        {props.footer.text}{" "}
        <a
          href={props.footer.href}
          class="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {props.footer.link}
        </a>
      </p>
    </section>
  )
}
