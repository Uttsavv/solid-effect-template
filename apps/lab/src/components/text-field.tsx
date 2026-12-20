import { TextField } from "@app/ui"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function TextFields() {
  return (
    <Specimen label="TextField" stack>
      <TextField name="name" label="Name" placeholder="Ada Lovelace" />
      <TextField
        name="email"
        type="email"
        label="Email"
        description="We never share it."
        autocomplete="off"
      />
      <TextField
        name="password"
        type="password"
        label="Password"
        error="Use 12 characters or more."
      />
      <TextField name="note" label="Note" multiline maxLength={500} />
    </Specimen>
  )
}

export default { group: "Inputs", title: "Text field", view: TextFields } satisfies Story
