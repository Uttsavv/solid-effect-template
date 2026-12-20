import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const RADII = ["rounded-sm", "rounded-md", "rounded-lg", "rounded-full"]
const STEPS = [1, 2, 3, 4, 6, 8, 12, 16]

function Shape() {
  return (
    <div class="grid gap-6">
      <Specimen label="Radius (from --radius)">
        <For each={RADII}>
          {(radius) => (
            <figure class="grid justify-items-center gap-2">
              <div class={`size-20 border border-border bg-primary ${radius}`} />
              <figcaption class="font-mono text-xs text-muted-foreground">{radius}</figcaption>
            </figure>
          )}
        </For>
      </Specimen>
      <Specimen label="ui-sdk spacing (--ui-spacing × n, scaled by --density)" stack>
        <For each={STEPS}>
          {(step) => (
            <div class="flex items-center gap-3">
              <code class="w-10 font-mono text-xs text-muted-foreground">{step}</code>
              <div
                class="h-3 rounded-sm bg-primary"
                style={{ width: `calc(var(--ui-spacing) * ${step})` }}
              />
            </div>
          )}
        </For>
      </Specimen>
      <Specimen label="Surfaces">
        <For each={["bg-background", "bg-card", "bg-muted"]}>
          {(surface) => (
            <div
              class={`grid size-28 place-items-center rounded-md border border-border ${surface}`}
            >
              <code class="font-mono text-xs">{surface}</code>
            </div>
          )}
        </For>
      </Specimen>
    </div>
  )
}

export default {
  group: "Tokens",
  title: "Radius, spacing and surfaces",
  view: Shape,
} satisfies Story
