import { generate, type PaletteConfig, palette, usedSteps } from "@app/ui/palette"
import tokensCss from "@app/ui/tokens.css?raw"
import { createSignal } from "solid-js"

export const FONTS = {
  inter: {
    label: "Inter",
    stack: '"Inter Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  system: { label: "System", stack: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  rounded: { label: "Rounded", stack: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif' },
  serif: { label: "Serif", stack: 'ui-serif, Georgia, "Times New Roman", serif' },
} as const

export type FontId = keyof typeof FONTS

export type Settings = {
  brandHue: number
  brandChroma: number
  neutralHue: number
  neutralChroma: number
  radius: number
  density: number
  border: number | null
  shadow: number
  font: FontId
}

const read = (name: string, fallback: number) => {
  const match = tokensCss.match(new RegExp(`${name}:\\s*([\\d.]+)`))
  return match ? Number.parseFloat(match[1]!) : fallback
}

export const DEFAULTS: Settings = {
  brandHue: palette.brand.hue,
  brandChroma: palette.brand.chroma,
  neutralHue: palette.neutral.hue,
  neutralChroma: palette.neutral.chroma,
  radius: read("--radius", 0.625),
  density: read("--density", 1),
  border: null,
  shadow: read("--shadow-strength", 1),
  font: "inter",
}

export const PRESETS: ReadonlyArray<{ name: string; settings: Partial<Settings> }> = [
  { name: "Neutral", settings: {} },
  {
    name: "Ocean",
    settings: { brandHue: 250, brandChroma: 0.16, neutralHue: 250, neutralChroma: 0.01 },
  },
  {
    name: "Forest",
    settings: { brandHue: 152, brandChroma: 0.13, neutralHue: 150, neutralChroma: 0.008 },
  },
  {
    name: "Rose",
    settings: { brandHue: 12, brandChroma: 0.17, neutralHue: 10, neutralChroma: 0.006 },
  },
  {
    name: "Amber",
    settings: { brandHue: 60, brandChroma: 0.14, neutralHue: 70, neutralChroma: 0.01 },
  },
  {
    name: "Violet",
    settings: {
      brandHue: 290,
      brandChroma: 0.18,
      neutralHue: 285,
      neutralChroma: 0.012,
      radius: 0.875,
    },
  },
]

const STORAGE_KEY = "lab:theme"

const uses = usedSteps(tokensCss).used

export const configOf = (s: Settings): PaletteConfig => ({
  ...palette,
  brand: { hue: s.brandHue, chroma: s.brandChroma },
  neutral: { hue: s.neutralHue, chroma: s.neutralChroma },
})

export const primitivesOf = (s: Settings) => generate(configOf(s), uses)

const cssDeclarations = (s: Settings): Array<[string, string]> => {
  const list: Array<[string, string]> = [
    ["--radius", `${s.radius}rem`],
    ["--density", String(s.density)],
    ["--font-sans-stack", FONTS[s.font].stack],
    ["--shadow-strength", String(s.shadow)],
  ]
  if (s.border !== null) {
    list.push([
      "--border",
      `color-mix(in oklch, var(--foreground) ${s.border}%, var(--background))`,
    ])
  }
  return list
}

const declarations = (s: Settings): Array<[string, string]> => [
  ...primitivesOf(s).map((p): [string, string] => [p.name, p.value]),
  ...cssDeclarations(s),
]

const PROPERTIES = declarations({ ...DEFAULTS, border: 0 }).map(([name]) => name)

const isDefault = (s: Settings) =>
  (Object.keys(DEFAULTS) as Array<keyof Settings>).every((key) => s[key] === DEFAULTS[key])

const [settings, setSettings] = createSignal<Settings>(DEFAULTS)

export { settings }

const apply = (s: Settings) => {
  const style = document.documentElement.style
  for (const name of PROPERTIES) style.removeProperty(name)
  if (isDefault(s)) return
  for (const [name, value] of declarations(s)) style.setProperty(name, value)
}

export const updateTheme = (patch: Partial<Settings>) => {
  const next = { ...settings(), ...patch }
  setSettings(next)
  apply(next)
  if (isDefault(next)) localStorage.removeItem(STORAGE_KEY)
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

export const resetTheme = () => updateTheme(DEFAULTS)

export const restoreTheme = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")
    if (stored && typeof stored === "object") {
      const next = { ...DEFAULTS, ...stored } as Settings
      if (!(next.font in FONTS)) next.font = DEFAULTS.font
      setSettings(next)
      apply(next)
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export const toExport = (s: Settings) => {
  const config = configOf(s)
  const paletteSource = `export const palette: PaletteConfig = {\n${Object.entries(config)
    .map(([ramp, { hue, chroma }]) => `  ${ramp}: { hue: ${hue}, chroma: ${chroma} },`)
    .join("\n")}\n}`
  const css = `:root {\n${cssDeclarations(s)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}`
  return `// packages/ui/src/palette.ts, then run pnpm palette\n${paletteSource}\n\n/* packages/ui/src/tokens.css */\n${css}`
}
