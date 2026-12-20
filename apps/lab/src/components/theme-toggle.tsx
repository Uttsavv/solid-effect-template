import { ThemeToggle } from "@app/ui"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function ThemeToggles() {
  return (
    <Specimen label="ThemeToggle">
      <ThemeToggle
        labels={{ label: "Colour theme", system: "Auto", light: "Light", dark: "Dark" }}
      />
    </Specimen>
  )
}

export default { group: "Actions", title: "Theme toggle", view: ThemeToggles } satisfies Story
