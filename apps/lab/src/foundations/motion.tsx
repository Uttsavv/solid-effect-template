import { Button } from "@app/ui"
import { createSignal, For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const DURATIONS = [
  { token: "--duration-press", use: "Button press feedback" },
  { token: "--duration-fast", use: "Tooltips, popovers, menus, selects" },
  { token: "--duration-base", use: "Dialog fade, backdrops, accordions" },
  { token: "--duration-slow", use: "Dialog scale, toasts" },
]

const EASINGS = [
  { token: "--ease-out", utility: "ease-out", use: "Anything entering or leaving" },
  { token: "--ease-in-out", utility: "ease-in-out", use: "Something moving across the screen" },
  { token: "--ease-drawer", utility: "ease-drawer", use: "Drawers and sheets" },
]

const RULES = [
  "Animate only to explain a change: feedback, where something came from, or a state change. Never for keyboard shortcuts or actions done hundreds of times a day.",
  "Use ease-out for enter and exit. Never ease-in on UI: it delays the moment the user is watching.",
  "Keep UI motion under 300ms. Dialogs, drawers and toasts may go to 250–500ms.",
  "Animate transform and opacity only. Start popups from scale 0.96, never from 0, and from the trigger via --transform-origin.",
  "Under prefers-reduced-motion the scale and slide tokens go to zero, so popups and dialogs only fade, and loops stop.",
]

function Track(props: { played: boolean; style: Record<string, string> }) {
  return (
    <div class="@container relative h-3 flex-1 rounded-full bg-muted">
      <div
        data-played={props.played ? "" : undefined}
        class="absolute inset-y-0 left-0 size-3 rounded-full bg-primary transition-[translate] motion-reduce:transition-none data-played:translate-x-[calc(100cqw-100%)]"
        style={props.style}
      />
    </div>
  )
}

function Motion() {
  const [played, setPlayed] = createSignal(false)
  const replay = () => setPlayed((value) => !value)

  return (
    <div class="grid gap-6">
      <Specimen label="When to animate" stack>
        <ul class="grid list-disc gap-2 ps-5 text-sm">
          <For each={RULES}>{(rule) => <li>{rule}</li>}</For>
        </ul>
      </Specimen>
      <Specimen label="Durations (ease-out)" stack>
        <For each={DURATIONS}>
          {(row) => (
            <div class="grid gap-1">
              <div class="flex items-baseline justify-between gap-3 text-sm">
                <code class="font-mono text-xs">{row.token}</code>
                <span class="text-muted-foreground">{row.use}</span>
              </div>
              <Track
                played={played()}
                style={{
                  "transition-duration": `var(${row.token})`,
                  "transition-timing-function": "var(--ease-out)",
                }}
              />
            </div>
          )}
        </For>
        <Button variant="outline" onClick={replay} class="justify-self-start">
          Play
        </Button>
      </Specimen>
      <Specimen label="Easing (slowed to 1s so the curves are easy to compare)" stack>
        <For each={EASINGS}>
          {(row) => (
            <div class="grid gap-1">
              <div class="flex items-baseline justify-between gap-3 text-sm">
                <code class="font-mono text-xs">
                  {row.token} · {row.utility}
                </code>
                <span class="text-muted-foreground">{row.use}</span>
              </div>
              <Track
                played={played()}
                style={{
                  "transition-duration": "1s",
                  "transition-timing-function": `var(${row.token})`,
                }}
              />
            </div>
          )}
        </For>
        <Button variant="outline" onClick={replay} class="justify-self-start">
          Play
        </Button>
      </Specimen>
      <Specimen label="Press feedback">
        <Button>Press and hold</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="secondary">Secondary</Button>
      </Specimen>
    </div>
  )
}

export default {
  title: "Motion",
  order: 6,
  summary: "Durations, easing and reduced motion for state changes, overlays and loading.",
  view: Motion,
} satisfies Story
