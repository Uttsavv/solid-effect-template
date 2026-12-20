import { Button } from "@app/ui"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/solid/segmented-control"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/solid/slider"
import { createMemo, createSignal, For, Show } from "solid-js"
import type { Story } from "../catalog.ts"
import { Showcase } from "../showcase/Showcase.tsx"
import {
  DEFAULTS,
  FONTS,
  type FontId,
  PRESETS,
  primitivesOf,
  resetTheme,
  type Settings,
  settings,
  toExport,
  updateTheme,
} from "./state.ts"

type NumericKey =
  "brandHue" | "brandChroma" | "neutralHue" | "neutralChroma" | "radius" | "density" | "shadow"

function Knob(props: {
  label: string
  key: NumericKey
  min: number
  max: number
  step: number
  digits?: number
}) {
  return (
    <Slider
      class="grid gap-2"
      value={settings()[props.key]}
      min={props.min}
      max={props.max}
      step={props.step}
      format={{ maximumFractionDigits: props.digits ?? 3 }}
      aria-label={props.label}
      onValueChange={(value) => updateTheme({ [props.key]: value } as Partial<Settings>)}
    >
      <div class="flex items-center justify-between text-sm">
        <span>{props.label}</span>
        <SliderValue aria-live="off" class="text-xs text-muted-foreground tabular-nums" />
      </div>
      <SliderControl>
        <SliderTrack>
          <SliderIndicator />
          <SliderThumb aria-label={props.label} />
        </SliderTrack>
      </SliderControl>
    </Slider>
  )
}

function Group(props: { title: string; children: import("@solidjs/web").JSX.Element }) {
  return (
    <section class="grid gap-4 border-t border-border pt-5">
      <h2 class="text-sm font-semibold">{props.title}</h2>
      {props.children}
    </section>
  )
}

const matches = (preset: Partial<Settings>) =>
  (Object.keys(DEFAULTS) as Array<keyof Settings>)
    .filter((key) => key !== "font" && key !== "border" && key !== "density")
    .every((key) => settings()[key] === ({ ...DEFAULTS, ...preset } as Settings)[key])

function Builder() {
  const [copied, setCopied] = createSignal<"idle" | "copied" | "failed">("idle")
  const css = createMemo(() => toExport(settings()))
  const clamped = createMemo(() =>
    primitivesOf(settings()).filter((p) => p.color.c < p.requested - 0.0005),
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css())
      setCopied("copied")
    } catch {
      setCopied("failed")
    }
    setTimeout(() => setCopied("idle"), 2000)
  }

  return (
    <div class="grid min-h-full lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside
        aria-label="Theme editor"
        class="grid content-start gap-5 border-border bg-card p-5 max-lg:border-b lg:sticky lg:top-[3.25rem] lg:h-[calc(100dvh-3.25rem)] lg:overflow-y-auto lg:border-e"
      >
        <div class="grid gap-1.5">
          <h1 class="text-xl font-semibold tracking-tight">Theme builder</h1>
          <p class="text-sm text-muted-foreground">
            Tune the tokens and watch a whole app update. Changes apply to every page of the lab and
            stay until you reset. When you like it, copy the CSS into{" "}
            <code class="font-mono text-xs">packages/ui/src/tokens.css</code>.
          </p>
        </div>

        <Group title="Presets">
          <div class="grid grid-cols-3 gap-2">
            <For each={PRESETS}>
              {(preset) => (
                <button
                  type="button"
                  aria-pressed={matches(preset.settings) ? "true" : "false"}
                  class="min-h-9 rounded-lg border border-border bg-background px-2 text-xs font-medium hover:bg-muted aria-pressed:border-ring aria-pressed:ring-2 aria-pressed:ring-ring/30"
                  onClick={() =>
                    updateTheme({ ...DEFAULTS, ...preset.settings, font: settings().font })
                  }
                >
                  {preset.name}
                </button>
              )}
            </For>
          </div>
        </Group>

        <Group title="Colour">
          <Knob label="Brand hue" key="brandHue" min={0} max={360} step={1} />
          <Knob label="Brand colourfulness" key="brandChroma" min={0} max={0.3} step={0.005} />
          <Knob label="Neutral hue" key="neutralHue" min={0} max={360} step={1} />
          <Knob label="Neutral tint" key="neutralChroma" min={0} max={0.04} step={0.001} />
        </Group>

        <Group title="Shape">
          <Knob label="Radius (rem)" key="radius" min={0} max={1.5} step={0.125} />
          <Slider
            class="grid gap-2"
            value={settings().border ?? 10}
            min={4}
            max={30}
            step={1}
            aria-label="Border strength"
            onValueChange={(value) => updateTheme({ border: value })}
          >
            <div class="flex items-center justify-between text-sm">
              <span>Border strength</span>
              <span class="text-xs text-muted-foreground tabular-nums">
                {settings().border === null ? "Default" : `${settings().border}%`}
              </span>
            </div>
            <SliderControl>
              <SliderTrack>
                <SliderIndicator />
                <SliderThumb aria-label="Border strength" />
              </SliderTrack>
            </SliderControl>
          </Slider>
          <Knob label="Shadow strength" key="shadow" min={0} max={3} step={0.25} digits={2} />
        </Group>

        <Group title="Type and density">
          <SegmentedControl
            aria-label="Font"
            value={settings().font}
            onValueChange={(value) =>
              value && value in FONTS && updateTheme({ font: value as FontId })
            }
            class="w-full"
          >
            <For each={Object.entries(FONTS)}>
              {([id, font]) => (
                <SegmentedControlItem value={id} class="min-h-8 flex-1 px-2 text-xs">
                  {font.label}
                </SegmentedControlItem>
              )}
            </For>
          </SegmentedControl>
          <Knob label="Density" key="density" min={0.75} max={1.25} step={0.025} />
        </Group>

        <Group title="Export">
          <div class="flex gap-2">
            <Button class="flex-1" onClick={() => void copy()}>
              {copied() === "copied"
                ? "Copied"
                : copied() === "failed"
                  ? "Copy failed"
                  : "Copy theme"}
            </Button>
            <Button variant="outline" onClick={resetTheme}>
              Reset
            </Button>
          </div>
          <details class="text-sm">
            <summary class="cursor-pointer text-muted-foreground">Show code</summary>
            <pre class="mt-2 overflow-x-auto rounded-md bg-muted p-3 font-mono text-xs">
              {css()}
            </pre>
          </details>
          <Show when={clamped().length > 0}>
            <p class="text-xs text-muted-foreground" data-clamped>
              {clamped().length} colour {clamped().length === 1 ? "step is" : "steps are"} outside
              sRGB, so their chroma was reduced to fit.
            </p>
          </Show>
          <Show when={settings().font !== "inter"}>
            <p class="text-xs text-muted-foreground">
              The font only changes if it is installed or loaded by the app.
            </p>
          </Show>
        </Group>
      </aside>
      <Showcase />
    </div>
  )
}

export default {
  title: "Theme builder",
  summary: "Tune colours, radius, borders, type and density against a realistic app, then export.",
  layout: "full",
  view: Builder,
} satisfies Story
