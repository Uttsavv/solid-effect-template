import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance, TokenRow } from "../Doc.tsx"

const STEPS = [
  { step: 1, note: "Icon to label." },
  { step: 2, note: "Inside compact controls." },
  { step: 3, note: "Between related controls." },
  { step: 4, note: "Card padding on small screens, gaps in a form." },
  { step: 6, note: "Card padding, gaps between groups." },
  { step: 8, note: "Between sections inside a page." },
  { step: 12, note: "Between major page regions." },
  { step: 16, note: "Page top and bottom on large screens." },
]

function Spacing() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="Scale"
        lead="Every gap is a multiple of a 4px step, scaled by --density. The ui-sdk components use the same step through --ui-spacing, so density changes the whole interface together."
      >
        <div class="rounded-xl border border-border bg-card px-5">
          <For each={STEPS}>
            {(row) => (
              <TokenRow name={`${row.step} · ${row.step * 4}px`} note={row.note}>
                <div
                  class="h-3 rounded-sm bg-primary"
                  style={{ width: `calc(var(--ui-spacing) * ${row.step})` }}
                />
              </TokenRow>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection
        title="Density"
        lead="--density runs from 0.75 to 1.25. Try it in the Theme builder: controls, padding and gaps all follow."
      />
      <DocSection title="Usage">
        <Guidance
          do={[
            "Use Tailwind gap, p and m utilities on the 4px scale.",
            "Group related items closer than unrelated ones.",
            "Prefer gap on a grid or flex parent over margins on children.",
          ]}
          dont={[
            "Use arbitrary values like p-[13px].",
            "Separate items with lines when space alone would do.",
            "Hard-code pixel sizes inside components; they ignore density.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Spacing",
  order: 3,
  summary: "A 4px step that scales with density, so spacing stays consistent across the product.",
  view: Spacing,
} satisfies Story
