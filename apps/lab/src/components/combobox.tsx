import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@ui-sdk/solid/combobox"
import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const FRUITS = ["Apple", "Banana", "Cherry", "Mango", "Peach"]

function Comboboxes() {
  return (
    <Specimen label="Combobox" stack>
      <Combobox>
        <ComboboxLabel>Fruit</ComboboxLabel>
        <ComboboxInput placeholder="Search fruits…" />
        <ComboboxContent>
          <ComboboxList>
            <For each={FRUITS}>
              {(fruit) => <ComboboxItem value={fruit.toLowerCase()}>{fruit}</ComboboxItem>}
            </For>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Combobox", view: Comboboxes } satisfies Story
