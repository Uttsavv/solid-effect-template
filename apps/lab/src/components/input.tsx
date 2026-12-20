import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/solid/field"
import { Input, InputClear, InputGroup } from "@ui-sdk/solid/input"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Inputs() {
  return (
    <div class="grid gap-6">
      <Specimen label="Field" stack>
        <Field name="username">
          <FieldLabel>Username</FieldLabel>
          <Input autocomplete="off" placeholder="ada" />
          <FieldDescription>This is your public name.</FieldDescription>
        </Field>
        <Field name="email" invalid>
          <FieldLabel>Email</FieldLabel>
          <Input type="email" value="not-an-email" />
          <FieldError>Enter a valid email address.</FieldError>
        </Field>
        <Field name="disabled" disabled>
          <FieldLabel>Disabled</FieldLabel>
          <Input value="Read only for now" />
        </Field>
      </Specimen>
      <Specimen label="Search with clear button" stack>
        <InputGroup>
          <Input type="search" aria-label="Search" value="solid" />
          <InputClear aria-label="Clear search" />
        </InputGroup>
      </Specimen>
    </div>
  )
}

export default { group: "Inputs", title: "Input", view: Inputs } satisfies Story
