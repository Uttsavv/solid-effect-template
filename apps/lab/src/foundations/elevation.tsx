import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"

const LAYERS = [
  { name: "bg-background", note: "Level 0. The page." },
  { name: "bg-card border", note: "Level 1. Content on the page, separated by a border." },
  { name: "bg-popover shadow-md", note: "Level 2. Menus, popovers and tooltips." },
  { name: "bg-popover shadow-lg", note: "Level 3. Dialogs and sheets, above a scrim." },
]

function Elevation() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="Layers"
        lead="Depth comes mostly from surface colour and a hairline border. Shadows are kept for things that float above the page and can be dismissed. Every shadow-* utility reads an --elevation-* token, and --shadow-strength scales them all."
      >
        <div class="grid gap-6 rounded-xl bg-muted p-6 sm:grid-cols-2 xl:grid-cols-4">
          <For each={LAYERS}>
            {(layer) => (
              <figure class="grid gap-3">
                <div
                  class={`h-24 rounded-xl border border-border ${layer.name.replace(" border", "")}`}
                />
                <figcaption class="grid gap-0.5">
                  <code class="font-mono text-xs">{layer.name}</code>
                  <span class="text-xs text-muted-foreground">{layer.note}</span>
                </figcaption>
              </figure>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Separate cards from the page with a border, not a shadow.",
            "Give a floating layer one clear shadow so it reads as on top.",
            "In dark themes, raise a surface by making it lighter.",
          ]}
          dont={[
            "Add a shadow to every card.",
            "Stack translucent or blurred panels on top of each other.",
            "Use glow or coloured shadows.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Elevation",
  order: 5,
  summary: "Four layers from page to dialog, told apart by surface, border and a little shadow.",
  view: Elevation,
} satisfies Story
