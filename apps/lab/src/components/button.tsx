import { Button } from "@app/ui"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"
import { Specimen } from "../Specimen.tsx"

const wait = () => new Promise((resolve) => setTimeout(resolve, 1500))

function Buttons() {
  return (
    <div class="grid gap-8">
      <Specimen label="Variants">
        <Button>Default</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </Specimen>
      <Specimen label="Sizes">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
      </Specimen>
      <Specimen label="States">
        <Button disabled>Disabled</Button>
        <Button variant="outline" disabled>
          Outline disabled
        </Button>
        <Button onClick={wait}>Pending on click</Button>
      </Specimen>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Use one default button per view for the main action.",
            "Name the action and its object: Save note, not OK.",
            "Return a promise from onClick to show the pending state.",
          ]}
          dont={[
            "Put two default buttons side by side.",
            "Use a link variant for actions that change data.",
            "Disable a button without saying why nearby.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  group: "Actions",
  title: "Button",
  summary: "The solid-ui button from @app/ui, built on the ui-sdk button primitive.",
  view: Buttons,
} satisfies Story
