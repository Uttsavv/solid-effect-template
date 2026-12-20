import { Field, FieldLabel } from "@ui-sdk/solid/field"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/solid/radio"
import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const SPEEDS = [
  { value: "standard", label: "Standard" },
  { value: "express", label: "Express" },
  { value: "overnight", label: "Overnight" },
]

function Radios() {
  return (
    <Specimen label="Radio group" stack>
      <Field>
        <FieldLabel>Shipping speed</FieldLabel>
        <RadioGroup defaultValue="standard" class="grid gap-2">
          <For each={SPEEDS}>
            {(speed) => (
              <label class="flex items-center gap-2 text-sm">
                <Radio value={speed.value}>
                  <RadioIndicator />
                </Radio>
                {speed.label}
              </label>
            )}
          </For>
        </RadioGroup>
      </Field>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Radio", view: Radios } satisfies Story
