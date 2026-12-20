import { Toggle } from "@ui-sdk/solid/toggle"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Toggles() {
  return (
    <Specimen label="Toggle">
      <Toggle>Bold</Toggle>
      <Toggle defaultPressed>Italic</Toggle>
      <Toggle disabled>Underline</Toggle>
    </Specimen>
  )
}

export default { group: "Actions", title: "Toggle", view: Toggles } satisfies Story
