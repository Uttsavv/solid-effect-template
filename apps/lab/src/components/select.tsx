import { Field, FieldLabel } from "@ui-sdk/solid/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui-sdk/solid/select"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Selects() {
  return (
    <Specimen label="Select" stack>
      <Field>
        <FieldLabel>Role</FieldLabel>
        <Select placeholder="Select a role">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="viewer">Viewer</SelectItem>
            <SelectItem value="editor">Editor</SelectItem>
            <SelectItem value="owner">Owner</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Select", view: Selects } satisfies Story
