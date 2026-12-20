import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance, TokenRow } from "../Doc.tsx"

const SCALE = [
  {
    name: "text-3xl / semibold",
    class: "text-3xl font-semibold tracking-tight",
    note: "Page title. One per page.",
  },
  {
    name: "text-xl / semibold",
    class: "text-xl font-semibold tracking-tight",
    note: "Section heading.",
  },
  { name: "text-base / medium", class: "text-base font-medium", note: "Card and dialog titles." },
  { name: "text-sm", class: "text-sm", note: "Body copy, labels and controls. The default size." },
  {
    name: "text-xs",
    class: "text-xs text-muted-foreground",
    note: "Captions, hints and metadata.",
  },
  {
    name: "font-mono / text-xs",
    class: "font-mono text-xs",
    note: "Code, ids, tokens and file paths.",
  },
]

const WEIGHTS = [
  { name: "font-normal", note: "Body text." },
  { name: "font-medium", note: "Labels, buttons and emphasis inside a sentence." },
  { name: "font-semibold", note: "Headings and titles." },
]

function Typography() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="Type scale"
        lead="Inter for everything you read, JetBrains Mono for anything you might copy. The base size is 14px (text-sm), which suits dense product screens."
      >
        <div class="rounded-xl border border-border bg-card px-5">
          <For each={SCALE}>
            {(step) => (
              <TokenRow name={step.name} note={step.note}>
                <p class={`truncate ${step.class}`}>Notes you can find again</p>
              </TokenRow>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection
        title="Weights"
        lead="Three weights are enough. Contrast comes from size and colour first."
      >
        <div class="rounded-xl border border-border bg-card px-5">
          <For each={WEIGHTS}>
            {(weight) => (
              <TokenRow name={weight.name} note={weight.note}>
                <p class={`text-base ${weight.name}`}>The quick brown fox</p>
              </TokenRow>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection title="Text colour">
        <div class="rounded-xl border border-border bg-card px-5">
          <TokenRow name="text-foreground" note="Body copy and headings.">
            <p class="text-foreground">Saved 3 notes</p>
          </TokenRow>
          <TokenRow
            name="text-muted-foreground"
            note="Secondary details, never the only copy of key information."
          >
            <p class="text-muted-foreground">Edited 2 minutes ago</p>
          </TokenRow>
          <TokenRow name="text-primary" note="Links and the active item.">
            <p class="text-primary">Open settings</p>
          </TokenRow>
          <TokenRow
            name="text-destructive"
            note="Errors, next to the field or action they belong to."
          >
            <p class="text-destructive">Use 12 characters or more.</p>
          </TokenRow>
        </div>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Keep line length under about 70 characters with max-w-prose.",
            "Use sentence case for headings, buttons and labels.",
            "Use tabular-nums for numbers that change or line up in columns.",
            "Let one heading lead each section.",
          ]}
          dont={[
            "Use uppercase or letter-spaced labels as decoration.",
            "Go below text-xs, or use text-xs for body copy.",
            "Add a fourth weight or a second sans family.",
            "Rely on muted text for anything people must read to act.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Typography",
  order: 2,
  summary: "One family, a short scale and three weights that keep product screens readable.",
  view: Typography,
} satisfies Story
