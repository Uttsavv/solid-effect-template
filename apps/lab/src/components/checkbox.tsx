import { Checkbox, CheckboxIndicator } from "@ui-sdk/solid/checkbox"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Checkboxes() {
  return (
    <Specimen label="Checkbox" stack>
      <label class="flex items-center gap-2 text-sm">
        <Checkbox>
          <CheckboxIndicator />
        </Checkbox>
        Accept terms and conditions
      </label>
      <label class="flex items-center gap-2 text-sm">
        <Checkbox defaultChecked>
          <CheckboxIndicator />
        </Checkbox>
        Checked by default
      </label>
      <label class="flex items-center gap-2 text-sm">
        <Checkbox defaultChecked="indeterminate">
          <CheckboxIndicator />
        </Checkbox>
        Indeterminate
      </label>
      <label class="flex items-center gap-2 text-sm">
        <Checkbox disabled>
          <CheckboxIndicator />
        </Checkbox>
        Disabled
      </label>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Checkbox", view: Checkboxes } satisfies Story
