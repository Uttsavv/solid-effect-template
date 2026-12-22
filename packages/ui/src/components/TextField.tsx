import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/solid/field"
import { Textarea } from "@ui-sdk/solid/textarea"
import { Show } from "solid-js"
import { Input } from "./Input.tsx"

export type TextFieldProps = {
  name: string
  label: string
  type?: "text" | "email" | "password" | "search" | "url"
  description?: string | undefined
  error?: string | undefined
  required?: boolean
  autocomplete?: string
  placeholder?: string
  defaultValue?: string | undefined
  minLength?: number
  maxLength?: number
  multiline?: boolean
  readOnly?: boolean
}

export function TextField(props: TextFieldProps) {
  return (
    <Field
      name={props.name}
      invalid={props.error !== undefined}
      class="group/field cn-field flex w-full flex-col"
    >
      <FieldLabel class="cn-label cn-field-label flex w-fit">{props.label}</FieldLabel>
      <Show
        when={props.multiline}
        fallback={
          <Input
            type={props.type ?? "text"}
            required={props.required}
            autocomplete={props.autocomplete}
            placeholder={props.placeholder}
            defaultValue={props.defaultValue ?? ""}
            minlength={props.minLength}
            maxlength={props.maxLength}
            readonly={props.readOnly}
          />
        }
      >
        <Textarea
          required={props.required}
          placeholder={props.placeholder}
          defaultValue={props.defaultValue ?? ""}
          minlength={props.minLength}
          maxlength={props.maxLength}
          readonly={props.readOnly}
          rows={4}
          class="cn-textarea flex min-h-16 w-full outline-none placeholder:text-muted-foreground"
        />
      </Show>
      <Show when={props.description}>
        <FieldDescription class="cn-field-description">{props.description}</FieldDescription>
      </Show>
      <FieldError class="cn-field-error">{props.error}</FieldError>
    </Field>
  )
}
