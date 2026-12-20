import { Button } from "@app/ui"
import type { JSX } from "@solidjs/web"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"

function Empty(props: { title: string; body: string; children: JSX.Element }) {
  return (
    <div class="grid justify-items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
      <p class="text-base font-medium">{props.title}</p>
      <p class="max-w-sm text-sm text-muted-foreground">{props.body}</p>
      <div class="flex gap-2 pt-1">{props.children}</div>
    </div>
  )
}

function EmptyStates() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="First use"
        lead="Nothing exists yet. Explain what will appear here and offer the action that creates it."
      >
        <Empty title="No notes yet" body="Notes you write appear here, newest first.">
          <Button>Write a note</Button>
        </Empty>
      </DocSection>
      <DocSection
        title="No results"
        lead="A filter or search matched nothing. Repeat the query and offer a way back."
      >
        <Empty title="No notes match “quarterly”" body="Check the spelling or search all notes.">
          <Button variant="outline">Clear search</Button>
        </Empty>
      </DocSection>
      <DocSection
        title="Could not load"
        lead="Something failed. Say what, keep it calm, and offer a retry."
      >
        <Empty title="Notes didn't load" body="The server didn't answer. Your notes are safe.">
          <Button variant="outline">Try again</Button>
        </Empty>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Tell the three cases apart: nothing yet, nothing matches, and failed.",
            "Offer one clear next action.",
            "Keep the surrounding layout, so the page doesn't jump when content arrives.",
          ]}
          dont={[
            "Show a blank area or a lone spinner.",
            "Blame the user or use jokes in error states.",
            "Show zero when the real answer is unknown.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Empty states",
  summary: "What to show when there is nothing yet, nothing matches, or loading failed.",
  view: EmptyStates,
} satisfies Story
