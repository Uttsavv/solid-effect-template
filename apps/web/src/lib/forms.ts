import { Option, Schema } from "effect"

export type FieldErrors = Partial<Record<string, string>>

type Fields = Record<string, Schema.Top & { readonly DecodingServices: never }>

export const parseForm = <F extends Fields>(
  schema: Schema.Struct<F>,
  form: HTMLFormElement,
  messages: { readonly [K in keyof F]: string },
) => {
  const raw = new FormData(form)
  const data: Record<string, unknown> = {}
  const errors: FieldErrors = {}
  for (const [name, field] of Object.entries(schema.fields)) {
    const value = raw.get(name)
    const decoded = Schema.decodeUnknownOption(field)(typeof value === "string" ? value : "")
    if (Option.isSome(decoded)) data[name] = decoded.value
    else errors[name] = messages[name as keyof F]
  }
  if (Object.keys(errors).length > 0) return { ok: false as const, errors }
  return { ok: true as const, data: data as Schema.Struct<F>["Type"] }
}

export const focusFirstError = (form: HTMLFormElement, errors: FieldErrors) => {
  const name = Object.keys(errors).find((key) => key !== "form")
  const field = name ? form.elements.namedItem(name) : null
  if (field instanceof HTMLElement) field.focus()
}
