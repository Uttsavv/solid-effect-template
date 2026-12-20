import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@ui-sdk/solid/number-input"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function NumberInputs() {
  return (
    <Specimen label="Number input" stack>
      <NumberInput defaultValue={1} min={0}>
        <NumberInputGroup>
          <NumberInputDecrement aria-label="Decrease">−</NumberInputDecrement>
          <NumberInputControl aria-label="Quantity" />
          <NumberInputIncrement aria-label="Increase">+</NumberInputIncrement>
        </NumberInputGroup>
      </NumberInput>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Number input", view: NumberInputs } satisfies Story
