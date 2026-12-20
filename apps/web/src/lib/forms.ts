import type { z } from "zod"

export type FieldErrors = Partial<Record<string, string>>

export const parseForm = <S extends z.ZodType>(schema: S, form: HTMLFormElement) => {
  const result = schema.safeParse(Object.fromEntries(new FormData(form)))
  if (result.success) return { ok: true as const, data: result.data as z.output<S> }
  const errors: FieldErrors = {}
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "form")
    errors[key] ??= issue.message
  }
  return { ok: false as const, errors }
}

export const focusFirstError = (form: HTMLFormElement, errors: FieldErrors) => {
  const name = Object.keys(errors).find((key) => key !== "form")
  const field = name ? form.elements.namedItem(name) : null
  if (field instanceof HTMLElement) field.focus()
}
