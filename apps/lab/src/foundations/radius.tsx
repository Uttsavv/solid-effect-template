import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"

const RADII = [
  { name: "rounded-sm", note: "Badges, kbd, small chips." },
  { name: "rounded-md", note: "Inputs and menu items." },
  { name: "rounded-lg", note: "Buttons. Equals --radius." },
  { name: "rounded-xl", note: "Cards and panels." },
  { name: "rounded-2xl", note: "Dialogs and sheets." },
  { name: "rounded-full", note: "Avatars, switches and pills." },
]

function Radius() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="Scale"
        lead="All radii derive from one --radius token, so a rebrand can go sharp or soft in one change."
      >
        <div class="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          <For each={RADII}>
            {(radius) => (
              <figure class="grid gap-2">
                <div class={`aspect-square border border-border bg-muted ${radius.name}`} />
                <figcaption class="grid gap-0.5">
                  <code class="font-mono text-xs">{radius.name}</code>
                  <span class="text-xs text-muted-foreground">{radius.note}</span>
                </figcaption>
              </figure>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Grow the radius with the size of the object.",
            "Nest radii: an inner corner is the outer radius minus the padding between them.",
          ]}
          dont={[
            "Mix sharp and round corners on the same level.",
            "Set a fixed radius in pixels; it will not follow a rebrand.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Radius",
  order: 4,
  summary: "Corner radii from a single token, scaled by the size of the element.",
  view: Radius,
} satisfies Story
