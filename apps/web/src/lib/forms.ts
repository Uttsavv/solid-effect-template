import { NoteLimits } from "@app/contract"
import { z } from "zod"

export const SignInForm = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
})

export const SignUpForm = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.email("Enter a valid email address"),
  password: z.string().min(12, "Use at least 12 characters").max(128),
})

export const NoteForm = z.object({
  title: z.string().trim().min(1, "Give the note a title").max(NoteLimits.titleMax),
  body: z.string().max(NoteLimits.bodyMax).default(""),
})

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
