import { generate, type PaletteConfig, palette, usedSteps } from "@app/ui/palette"
import tokensCss from "@app/ui/tokens.css?raw"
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
import { createMemo, createSignal, For, Show } from "solid-js"
import type { Story } from "../catalog.ts"

type Knob = {
  name: string
  min: number
  max: number
  step: number
  unit: string
}

type ColorKnob = Knob & { ramp: "brand" | "neutral"; key: "hue" | "chroma" }

const COLOR_KNOBS: ReadonlyArray<ColorKnob> = [
  { name: "brand.hue", ramp: "brand", key: "hue", min: 0, max: 360, step: 1, unit: "" },
  { name: "brand.chroma", ramp: "brand", key: "chroma", min: 0, max: 0.3, step: 0.005, unit: "" },
  { name: "neutral.hue", ramp: "neutral", key: "hue", min: 0, max: 360, step: 1, unit: "" },
  {
    name: "neutral.chroma",
    ramp: "neutral",
    key: "chroma",
    min: 0,
    max: 0.05,
    step: 0.001,
    unit: "",
  },
]

const CSS_KNOBS: ReadonlyArray<Knob> = [
  { name: "--radius", min: 0, max: 1.5, step: 0.125, unit: "rem" },
  { name: "--density", min: 0.75, max: 1.25, step: 0.025, unit: "" },
]

const uses = usedSteps(tokensCss).used

const root = () => document.documentElement

const initial = (knob: Knob) =>
  Number.parseFloat(getComputedStyle(root()).getPropertyValue(knob.name)) || knob.min

const configSource = (config: PaletteConfig) =>
  `export const palette: PaletteConfig = {\n${Object.entries(config)
    .map(([ramp, { hue, chroma }]) => `  ${ramp}: { hue: ${hue}, chroma: ${chroma} },`)
    .join("\n")}\n}`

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
  const cssDefaults = Object.fromEntries(CSS_KNOBS.map((knob) => [knob.name, initial(knob)]))
  const [cssValues, setCssValues] = createSignal<Record<string, number>>({ ...cssDefaults })
  const [config, setConfig] = createSignal<PaletteConfig>(structuredClone(palette))

  const primitives = createMemo(() => generate(config(), uses))
  const clamped = createMemo(() => primitives().filter((p) => p.color.c < p.requested - 0.0005))

  const setColor = (knob: ColorKnob, value: number) => {
    const current = config()
    const next = { ...current, [knob.ramp]: { ...current[knob.ramp], [knob.key]: value } }
    setConfig(next)
    for (const p of generate(next, uses)) root().style.setProperty(p.name, p.value)
  }

  const setCss = (knob: Knob, value: number) => {
    setCssValues((current) => ({ ...current, [knob.name]: value }))
    root().style.setProperty(knob.name, `${value}${knob.unit}`)
  }

  const reset = () => {
    for (const use of uses) root().style.removeProperty(`--${use.ramp}-${use.step}`)
    for (const knob of CSS_KNOBS) root().style.removeProperty(knob.name)
    setConfig(structuredClone(palette))
    setCssValues({ ...cssDefaults })
  }

  const output = createMemo(() => {
    const lines = CSS_KNOBS.map((knob) => `  ${knob.name}: ${cssValues()[knob.name]}${knob.unit};`)
    return `${configSource(config())}\n\n:root {\n${lines.join("\n")}\n}`
  })

  return (
    <div class="grid gap-6">
      <p class="max-w-prose text-sm text-muted-foreground">
        Preview a rebrand live across every page of the lab. The hue and chroma knobs regenerate the
        OKLCH ramps with the same code as <code class="font-mono">pnpm palette</code>. Nothing is
        saved: paste the palette into <code class="font-mono">packages/ui/src/palette.ts</code> and
        the rest into <code class="font-mono">tokens.css</code>, run{" "}
        <code class="font-mono">pnpm palette</code>, then check the Colour page for contrast.
      </p>
      <div class="grid gap-6 lg:grid-cols-2">
        <section class="grid content-start gap-5 rounded-xl border border-border bg-card p-6">
          <h2 class="text-sm font-medium">Knobs</h2>
          <For each={COLOR_KNOBS}>
            {(knob) => (
              <KnobSlider
                knob={knob}
                value={config()[knob.ramp][knob.key]}
                onChange={(value) => setColor(knob, value)}
              />
            )}
          </For>
          <For each={CSS_KNOBS}>
            {(knob) => (
              <KnobSlider
                knob={knob}
                value={cssValues()[knob.name] ?? knob.min}
                onChange={(value) => setCss(knob, value)}
              />
            )}
          </For>
          <Show when={clamped().length > 0}>
            <p class="text-sm text-muted-foreground" data-clamped>
              Outside sRGB, chroma reduced to fit:{" "}
              {clamped()
                .map((p) => `${p.name} ${p.requested} → ${p.color.c}`)
                .join(", ")}
            </p>
          </Show>
          <div class="flex gap-3">
            <Button onClick={reset}>Reset</Button>
            <Button data-variant="solid" onClick={() => navigator.clipboard.writeText(output())}>
              Copy
            </Button>
          </div>
          <pre class="overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">{output()}</pre>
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
    "Turn the brand knobs to regenerate the OKLCH ramps and watch every page of the lab update.",
  view: Rebrand,
} satisfies Story
