import { Button } from "@ui-sdk/solid/button"
import { Field, FieldLabel } from "@ui-sdk/solid/field"
import { Input } from "@ui-sdk/solid/input"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/solid/slider"
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch"
import { createMemo, createSignal, For } from "solid-js"
import type { Story } from "../catalog.ts"

type Knob = {
  name: string
  label: string
  min: number
  max: number
  step: number
  unit: string
}

const KNOBS: ReadonlyArray<Knob> = [
  { name: "--brand-hue", label: "Brand hue", min: 0, max: 360, step: 1, unit: "" },
  { name: "--brand-chroma", label: "Brand chroma", min: 0, max: 0.3, step: 0.005, unit: "" },
  { name: "--neutral-hue", label: "Neutral hue", min: 0, max: 360, step: 1, unit: "" },
  { name: "--neutral-chroma", label: "Neutral chroma", min: 0, max: 0.05, step: 0.001, unit: "" },
  { name: "--radius", label: "Radius", min: 0, max: 1.5, step: 0.125, unit: "rem" },
  { name: "--density", label: "Density", min: 0.75, max: 1.25, step: 0.025, unit: "" },
]

const root = () => document.documentElement

const initial = (knob: Knob) =>
  Number.parseFloat(getComputedStyle(root()).getPropertyValue(knob.name)) || knob.min

function KnobSlider(props: { knob: Knob; value: number; onChange: (value: number) => void }) {
  return (
    <Field>
      <FieldLabel class="font-mono text-xs">{props.knob.name}</FieldLabel>
      <Slider
        value={props.value}
        min={props.knob.min}
        max={props.knob.max}
        step={props.knob.step}
        format={{ maximumFractionDigits: 3 }}
        onValueChange={(next) => props.onChange(next)}
      >
        <SliderValue aria-live="off" class="text-xs tabular-nums" />
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </Field>
  )
}

function Rebrand() {
  const defaults = Object.fromEntries(KNOBS.map((knob) => [knob.name, initial(knob)]))
  const [values, setValues] = createSignal<Record<string, number>>({ ...defaults })

  const set = (knob: Knob, value: number) => {
    setValues((current) => ({ ...current, [knob.name]: value }))
    root().style.setProperty(knob.name, `${value}${knob.unit}`)
  }

  const reset = () => {
    for (const knob of KNOBS) root().style.removeProperty(knob.name)
    setValues({ ...defaults })
  }

  const css = createMemo(() => {
    const lines = KNOBS.map((knob) => `  ${knob.name}: ${values()[knob.name]}${knob.unit};`)
    return `:root {\n${lines.join("\n")}\n}`
  })

  return (
    <div class="grid gap-6">
      <p class="max-w-prose text-sm text-muted-foreground">
        Preview a rebrand live across every page of the lab. Nothing is saved: copy the result into{" "}
        <code class="font-mono">packages/ui/src/tokens.css</code> when you like it, then check the
        Colours page for contrast.
      </p>
      <div class="grid gap-6 lg:grid-cols-2">
        <section class="grid content-start gap-5 rounded-xl border border-border bg-card p-6">
          <h2 class="text-sm font-medium">Knobs</h2>
          <For each={KNOBS}>
            {(knob) => (
              <KnobSlider
                knob={knob}
                value={values()[knob.name] ?? knob.min}
                onChange={(value) => set(knob, value)}
              />
            )}
          </For>
          <div class="flex gap-3">
            <Button onClick={reset}>Reset</Button>
            <Button data-variant="solid" onClick={() => navigator.clipboard.writeText(css())}>
              Copy CSS
            </Button>
          </div>
          <pre class="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">{css()}</pre>
        </section>
        <section class="grid content-start gap-4 rounded-xl border border-border bg-card p-6">
          <h2 class="text-sm font-medium">Preview</h2>
          <div class="flex flex-wrap gap-3">
            <Button data-variant="solid">Save changes</Button>
            <Button>Cancel</Button>
            <Button data-variant="destructive">Delete</Button>
          </div>
          <Field>
            <FieldLabel>Project name</FieldLabel>
            <Input placeholder="Acme" />
          </Field>
          <label class="flex items-center gap-3 text-sm">
            <Switch defaultChecked>
              <SwitchThumb />
            </Switch>
            Email me about changes
          </label>
          <div class="rounded-md bg-muted p-4 text-sm">
            <p class="font-medium">Muted panel</p>
            <p class="text-muted-foreground">Secondary text sits on muted surfaces.</p>
            <a href="#/colors" class="text-primary underline">
              Check contrast
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}

export default {
  title: "Rebrand",
  summary:
    "Turn the brand knobs and watch every page of the lab update, then copy the CSS into tokens.css.",
  view: Rebrand,
} satisfies Story
