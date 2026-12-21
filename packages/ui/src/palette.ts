import { clampChroma, type Oklch } from "culori"

export type Hue = { hue: number; chroma: number }

export type PaletteConfig = {
  neutral: Hue
  brand: Hue
  danger: Hue
  success: Hue
}

export const palette: PaletteConfig = {
  neutral: { hue: 264, chroma: 0 },
  brand: { hue: 264, chroma: 0 },
  danger: { hue: 27, chroma: 0.22 },
  success: { hue: 150, chroma: 0.15 },
}

export const ramps = Object.keys(palette) as ReadonlyArray<keyof PaletteConfig>

export type Ramp = (typeof ramps)[number]

export const lightness = {
  0: 1,
  50: 0.985,
  100: 0.97,
  200: 0.922,
  250: 0.8,
  300: 0.72,
  400: 0.62,
  500: 0.52,
  600: 0.45,
  700: 0.32,
  800: 0.269,
  850: 0.205,
  900: 0.145,
  1000: 0,
} as const satisfies Record<number, number>

export type Step = keyof typeof lightness

export const steps = Object.keys(lightness).map(Number) as ReadonlyArray<Step>

const isStep = (value: number): value is Step => value in lightness

const isRamp = (value: string): value is Ramp => (ramps as ReadonlyArray<string>).includes(value)

const reference = new RegExp(`var\\(--(${ramps.join("|")})-(\\d+)\\)`, "g")

export type Use = { ramp: Ramp; step: Step }

export type UnknownStep = { ramp: Ramp; step: number }

export const usedSteps = (css: string) => {
  const used = new Map<string, Use>()
  const unknown: Array<UnknownStep> = []
  for (const [, ramp = "", raw = ""] of css.matchAll(reference)) {
    const step = Number(raw)
    if (!isRamp(ramp)) continue
    if (isStep(step)) used.set(`--${ramp}-${step}`, { ramp, step })
    else unknown.push({ ramp, step })
  }
  const order = (use: Use) => ramps.indexOf(use.ramp) * 10_000 + use.step
  return { used: [...used.values()].sort((a, b) => order(a) - order(b)), unknown }
}

const round = (value: number, digits: number) => Number(value.toFixed(digits))

export type Primitive = Use & {
  name: string
  color: Oklch
  requested: number
  value: string
}

export const primitive = (config: PaletteConfig, use: Use): Primitive => {
  const { hue, chroma } = config[use.ramp]
  const l = lightness[use.step]
  const edge = l === 0 || l === 1
  const wanted: Oklch = { mode: "oklch", l, c: edge ? 0 : chroma, h: hue }
  const mapped = clampChroma(wanted, "oklch", "rgb") as Oklch
  const c = round(mapped.c ?? 0, 3)
  const color: Oklch = { mode: "oklch", l, c, h: hue }
  return {
    ...use,
    name: `--${use.ramp}-${use.step}`,
    color,
    requested: wanted.c,
    value: c === 0 ? `oklch(${l} 0 0)` : `oklch(${l} ${c} ${round(hue, 1)})`,
  }
}

export const generate = (config: PaletteConfig, uses: ReadonlyArray<Use>) =>
  uses.map((use) => primitive(config, use))

export const paletteCss = (primitives: ReadonlyArray<Primitive>) =>
  `:root {\n${primitives.map((p) => `  ${p.name}: ${p.value};`).join("\n")}\n}\n`
