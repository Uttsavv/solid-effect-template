import { Switch, SwitchThumb } from "@ui-sdk/solid/switch"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Switches() {
  return (
    <Specimen label="Switch" stack>
      <label class="flex items-center gap-3 text-sm">
        <Switch>
          <SwitchThumb />
        </Switch>
        Airplane mode
      </label>
      <label class="flex items-center gap-3 text-sm">
        <Switch defaultChecked>
          <SwitchThumb />
        </Switch>
        Wi-Fi
      </label>
      <label class="flex items-center gap-3 text-sm">
        <Switch disabled>
          <SwitchThumb />
        </Switch>
        Disabled
      </label>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Switch", view: Switches } satisfies Story
