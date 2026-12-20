import { createMemo, For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"
import {
  colorTokens,
  contrast,
  createTokenRevision,
  primitiveTokens,
  resolveColor,
  rolesOf,
  type Theme,
  themes,
  utilityOf,
} from "./read.ts"

const THEME_NAMES: Record<Theme, string> = { light: "Light", dark: "Dark", darker: "Darker" }

type Pair = { label: string; fg: string; bg: string; minimum: number }

const PAIRS: ReadonlyArray<Pair> = [
  { label: "Text on background", fg: "var(--foreground)", bg: "var(--background)", minimum: 4.5 },
  { label: "Text on surface", fg: "var(--foreground)", bg: "var(--card)", minimum: 4.5 },
  {
    label: "Muted text on background",
    fg: "var(--muted-foreground)",
    bg: "var(--background)",
    minimum: 4.5,
  },
  { label: "Muted text on muted", fg: "var(--muted-foreground)", bg: "var(--muted)", minimum: 4.5 },
  {
    label: "Primary text on background",
    fg: "var(--primary)",
    bg: "var(--background)",
    minimum: 4.5,
  },
  {
    label: "Text on primary",
    fg: "var(--primary-foreground)",
    bg: "var(--primary)",
    minimum: 4.5,
  },
  {
    label: "Text on primary, hovered",
    fg: "var(--primary-foreground)",
    bg: "color-mix(in oklab, var(--primary) 80%, var(--background))",
    minimum: 4.5,
  },
  {
    label: "Destructive text on background",
    fg: "var(--destructive)",
    bg: "var(--background)",
    minimum: 4.5,
  },
  {
    label: "Destructive button text",
    fg: "var(--destructive)",
    bg: "color-mix(in oklab, var(--destructive) 8%, var(--background))",
    minimum: 4.5,
  },
  {
    label: "Destructive button text, hovered",
    fg: "var(--destructive)",
    bg: "color-mix(in oklab, var(--destructive) 14%, var(--background))",
    minimum: 4.5,
  },
  { label: "Success on background", fg: "var(--success)", bg: "var(--background)", minimum: 3 },
  {
    label: "Destructive text on surface",
    fg: "var(--destructive)",
    bg: "var(--card)",
    minimum: 4.5,
  },
  { label: "Input edge on background", fg: "var(--input)", bg: "var(--background)", minimum: 3 },
  { label: "Input edge on surface", fg: "var(--input)", bg: "var(--card)", minimum: 3 },
  { label: "Focus ring on background", fg: "var(--ring)", bg: "var(--background)", minimum: 3 },
  { label: "Focus ring on surface", fg: "var(--ring)", bg: "var(--card)", minimum: 3 },
]

const ROLES = [
  {
    name: "background / foreground",
    tile: "bg-background text-foreground",
    note: "The page and its body text.",
  },
  {
    name: "card / card-foreground",
    tile: "bg-card text-card-foreground",
    note: "Raised content that sits on the page.",
  },
  {
    name: "primary / primary-foreground",
    tile: "bg-primary text-primary-foreground",
    note: "The one main action on a screen.",
  },
  {
    name: "secondary / secondary-foreground",
    tile: "bg-secondary text-secondary-foreground",
    note: "Quieter actions and selected rows.",
  },
  {
    name: "muted / muted-foreground",
    tile: "bg-muted text-muted-foreground",
    note: "Hints, captions and disabled content.",
  },
  {
    name: "destructive",
    tile: "bg-destructive/10 text-destructive",
    note: "Errors and actions that delete.",
  },
  {
    name: "border / input / ring",
    tile: "border-2 border-ring bg-background text-foreground",
    note: "Dividers, field edges and focus.",
  },
]

function Swatch(props: { value: string }) {
  return (
    <div class="flex items-center gap-3">
      <span
        class="size-10 shrink-0 rounded-md border border-border"
        style={{ "background-color": props.value }}
      />
      <code class="font-mono text-xs text-muted-foreground">{props.value}</code>
    </div>
  )
}

function Colors() {
  const revision = createTokenRevision()

  const tokens = createMemo(() => {
    revision()
    return colorTokens.map((token) => ({
      token,
      utility: utilityOf.get(token),
      values: themes.map((theme) => resolveColor(`var(${token})`, theme)),
    }))
  })

  const pairs = createMemo(() => {
    revision()
    return PAIRS.map((pair) => ({
      ...pair,
      ratios: themes.map((theme) =>
        contrast(resolveColor(pair.fg, theme), resolveColor(pair.bg, theme)),
      ),
    }))
  })

  const ramp = createMemo(() => {
    revision()
    return primitiveTokens.map((token) => ({
      token,
      value: getComputedStyle(document.documentElement).getPropertyValue(token).trim(),
      roles: rolesOf(token),
    }))
  })

  return (
    <div class="grid gap-12">
      <DocSection
        title="Roles"
        lead="Choose colours by role, not by hue. Every surface has a matching foreground, so text on it always passes contrast in light, dark and darker themes."
      >
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <For each={ROLES}>
            {(role) => (
              <figure class="grid gap-2">
                <div
                  class={`grid h-20 content-end rounded-xl border border-border p-3 text-sm font-medium ${role.tile}`}
                >
                  Aa
                </div>
                <figcaption class="grid gap-0.5">
                  <code class="font-mono text-xs">{role.name}</code>
                  <span class="text-sm text-muted-foreground">{role.note}</span>
                </figcaption>
              </figure>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Use the Tailwind utility for the role, such as bg-card or text-muted-foreground.",
            "Pair each surface with its own foreground token.",
            "Keep primary to one action per view; the web e2e suite fails a page with two.",
            "Check the contrast table below after any token change.",
            "Change a role by pointing it at another ramp step, adjusting lightness, not hue.",
          ]}
          dont={[
            "Write raw hex or oklch values in components.",
            "Use colour alone to show state; add text or an icon.",
            "Put muted-foreground text on a primary surface.",
            "Invent new tokens for one-off tweaks; adjust the role instead.",
          ]}
        />
      </DocSection>
      <DocSection
        title="Contrast"
        lead="The pairs components actually draw, measured live in Light, Dark and Darker against WCAG AA. A failing pair fails pnpm test:lab."
      >
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <caption class="sr-only">Contrast</caption>
            <thead>
              <tr class="border-b border-border text-start text-muted-foreground">
                <th scope="col" class="py-2 text-start font-medium">
                  Pair
                </th>
                <th scope="col" class="py-2 text-start font-medium">
                  Needs
                </th>
                <For each={themes}>
                  {(theme) => (
                    <th scope="col" class="py-2 text-start font-medium">
                      {THEME_NAMES[theme]}
                    </th>
                  )}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={pairs()}>
                {(pair) => (
                  <tr class="border-b border-border">
                    <th scope="row" class="py-2 text-start font-normal">
                      {pair.label}
                    </th>
                    <td class="py-2 tabular-nums">{pair.minimum}:1</td>
                    <For each={pair.ratios} keyed={false}>
                      {(ratio) => (
                        <td class="py-2 tabular-nums" data-pass={ratio() >= pair.minimum}>
                          {ratio().toFixed(2)}:1 {ratio() >= pair.minimum ? "✓ pass" : "✗ fail"}
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </DocSection>
      <DocSection
        title="Ramps"
        lead="The primitive tier: OKLCH steps generated by culori from packages/ui/src/palette.ts, clamped to sRGB. pnpm palette writes palette.css with only the steps a role uses, and every step lists its roles. Components never use these directly; pnpm check:colors fails if they do."
      >
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <caption class="sr-only">Primitive ramp steps</caption>
            <thead>
              <tr class="border-b border-border text-muted-foreground">
                <th scope="col" class="py-2 text-start font-medium">
                  Step
                </th>
                <th scope="col" class="py-2 text-start font-medium">
                  Value
                </th>
                <th scope="col" class="py-2 text-start font-medium">
                  Roles
                </th>
              </tr>
            </thead>
            <tbody>
              <For each={ramp()}>
                {(row) => (
                  <tr class="border-b border-border" data-primitive={row.token}>
                    <th scope="row" class="py-2 text-start font-mono text-xs font-normal">
                      {row.token}
                    </th>
                    <td class="py-2">
                      <Swatch value={row.value} />
                    </td>
                    <td class="py-2 font-mono text-xs" data-roles={row.roles.length}>
                      {row.roles.join(", ")}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </DocSection>
      <DocSection
        title="All tokens"
        lead="Every semantic token in packages/ui/src/tokens.css, resolved in each theme. Components use only these. Changes in the Theme builder show here live."
      >
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-sm">
            <caption class="sr-only">Colour tokens</caption>
            <thead>
              <tr class="border-b border-border text-muted-foreground">
                <th scope="col" class="py-2 text-start font-medium">
                  Token
                </th>
                <th scope="col" class="py-2 text-start font-medium">
                  Tailwind
                </th>
                <For each={themes}>
                  {(theme) => (
                    <th scope="col" class="py-2 text-start font-medium">
                      {THEME_NAMES[theme]}
                    </th>
                  )}
                </For>
              </tr>
            </thead>
            <tbody>
              <For each={tokens()}>
                {(row) => (
                  <tr class="border-b border-border">
                    <th scope="row" class="py-2 text-start font-mono text-xs font-normal">
                      {row.token}
                    </th>
                    <td class="py-2 font-mono text-xs text-muted-foreground">
                      {row.utility ? `*-${row.utility}` : "—"}
                    </td>
                    <For each={row.values} keyed={false}>
                      {(value) => (
                        <td class="py-2">
                          <Swatch value={value()} />
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </div>
      </DocSection>
    </div>
  )
}

export default {
  title: "Colour",
  order: 1,
  summary:
    "Semantic colour roles shared by the web app and every component, with live contrast checks.",
  view: Colors,
} satisfies Story
