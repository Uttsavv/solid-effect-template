import { Button } from "@ui-sdk/solid/button"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const wait = () => new Promise((resolve) => setTimeout(resolve, 1500))

function Buttons() {
  return (
    <div class="grid gap-6">
      <Specimen label="Variants">
        <Button>Default</Button>
        <Button data-variant="solid">Solid</Button>
        <Button data-variant="destructive">Destructive</Button>
      </Specimen>
      <Specimen label="States">
        <Button disabled>Disabled</Button>
        <Button data-variant="solid" disabled>
          Solid disabled
        </Button>
        <Button data-variant="solid" onClick={wait}>
          Pending on click
        </Button>
      </Specimen>
    </div>
  )
}

export default { group: "Actions", title: "Button", view: Buttons } satisfies Story
