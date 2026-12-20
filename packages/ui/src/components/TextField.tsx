import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/solid/field"
import { Input } from "@ui-sdk/solid/input"
import { Textarea } from "@ui-sdk/solid/textarea"
import { Show } from "solid-js"

export type TextFieldProps = {
  name: string
  label: string
  type?: "text" | "email" | "password" | "search" | "url"
  description?: string | undefined
  error?: string | undefined
  required?: boolean
  autocomplete?: string
  placeholder?: string
  minLength?: number
  maxLength?: number
  multiline?: boolean
}

export function TextField(props: TextFieldProps) {
  return (
    <Field name={props.name} invalid={props.error !== undefined}>
      <FieldLabel>{props.label}</FieldLabel>
      <Show
        when={props.multiline}
        fallback={
          <Input
            type={props.type ?? "text"}
            required={props.required}
            autocomplete={props.autocomplete}
            placeholder={props.placeholder}
            minlength={props.minLength}
            maxlength={props.maxLength}
          />
        }
      >
        <Textarea
          required={props.required}
          placeholder={props.placeholder}
          minlength={props.minLength}
          maxlength={props.maxLength}
          rows={4}
        />
      </Show>
      <Show when={props.description}>
        <FieldDescription>{props.description}</FieldDescription>
      </Show>
      <FieldError>{props.error}</FieldError>
    </Field>
  )
}
