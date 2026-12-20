import { Field, FieldLabel } from "@ui-sdk/solid/field"
import { Textarea } from "@ui-sdk/solid/textarea"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Textareas() {
  return (
    <Specimen label="Textarea" stack>
      <Field name="bio">
        <FieldLabel>Bio</FieldLabel>
        <Textarea rows={4} placeholder="A few words about you" />
      </Field>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Textarea", view: Textareas } satisfies Story
