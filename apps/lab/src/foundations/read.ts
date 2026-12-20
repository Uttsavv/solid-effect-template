import paletteCss from "@app/ui/palette.css?raw"
import stylesCss from "@app/ui/styles.css?raw"
import tokensCss from "@app/ui/tokens.css?raw"
import { createSignal, onSettled } from "solid-js"

export const themes = ["light", "dark", "darker"] as const

export type Theme = (typeof themes)[number]

const unique = (matches: Iterable<RegExpMatchArray>) => [...new Set([...matches].map((m) => m[1]!))]

export const colorTokens = unique(
  tokensCss.matchAll(/^\s*(--(?!ui-|font-|text-|radius|density|touch-)[\w-]+)\s*:/gm),
)

export const primitiveTokens = unique(paletteCss.matchAll(/^\s*(--[\w-]+)\s*:/gm))

export const rolesOf = (primitive: string) =>
  unique(tokensCss.matchAll(new RegExp(`^\\s*(--[\\w-]+)\\s*:[^;]*var\\(${primitive}\\)`, "gm")))

export const utilityOf = new Map(
  [...stylesCss.matchAll(/--color-([\w-]+):\s*var\((--[\w-]+)\)/g)].map((m) => [m[2]!, m[1]!]),
)

export const resolveColor = (value: string, theme: Theme) => {
  const html = document.documentElement
  const previous = html.getAttribute("data-theme")
  html.setAttribute("data-theme", theme)
  const probe = document.createElement("div")
  probe.style.backgroundColor = value
  document.body.append(probe)
  const resolved = getComputedStyle(probe).backgroundColor
  probe.remove()
  if (previous === null) html.removeAttribute("data-theme")
  else html.setAttribute("data-theme", previous)
  return resolved
}

const canvas = () => {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!context) throw new Error("2D canvas is unavailable")
  return context
}

let context: CanvasRenderingContext2D | undefined

const srgbOf = (color: string) => {
  context ??= canvas()
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = "#000"
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b] as const
}

const luminance = (color: string) => {
  const [r, g, b] = srgbOf(color).map((channel) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrast = (foreground: string, background: string) => {
  const [hi, lo] = [luminance(foreground), luminance(background)].sort((a, b) => b - a) as [
    number,
    number,
  ]
  return (hi + 0.05) / (lo + 0.05)
}

export const createTokenRevision = () => {
  const [revision, setRevision] = createSignal(0)
  onSettled(() => {
    const bump = () => setRevision((n) => n + 1)
    const observer = new MutationObserver(bump)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] })
    return () => observer.disconnect()
  })
  return revision
}
