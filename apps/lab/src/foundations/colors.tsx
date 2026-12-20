import { createMemo, For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"
import {
  colorTokens,
  contrast,
  createTokenRevision,
  resolveColor,
  type Scheme,
  utilityOf,
} from "./read.ts"

const SCHEMES: ReadonlyArray<Scheme> = ["light", "dark"]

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
    bg: "color-mix(in oklab, var(--primary) 85%, var(--background))",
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
  { label: "Input edge on background", fg: "var(--input)", bg: "var(--background)", minimum: 3 },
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

function Swatch(props: { token: string; scheme: Scheme; value: string }) {
  return (
    <div class="flex items-center gap-3">
      <span
        class="size-10 shrink-0 rounded-md border border-border"
        style={{ "color-scheme": props.scheme, "background-color": `var(${props.token})` }}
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
      values: SCHEMES.map((scheme) => resolveColor(`var(${token})`, scheme)),
    }))
  })

  const pairs = createMemo(() => {
    revision()
    return PAIRS.map((pair) => ({
      ...pair,
      ratios: SCHEMES.map((scheme) =>
        contrast(resolveColor(pair.fg, scheme), resolveColor(pair.bg, scheme)),
      ),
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
            "Keep primary to one action per view so it stays meaningful.",
            "Check the contrast table below after any token change.",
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
        lead="The pairs components actually draw, measured live in both schemes against WCAG AA."
      >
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
              <th scope="col" class="py-2 text-start font-medium">
                Light
              </th>
              <th scope="col" class="py-2 text-start font-medium">
                Dark
              </th>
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
      </DocSection>
      <DocSection
        title="All tokens"
        lead="Every colour in packages/ui/src/tokens.css, resolved in light and dark. Changes on the Rebrand page show here live."
      >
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
              <th scope="col" class="py-2 text-start font-medium">
                Light
              </th>
              <th scope="col" class="py-2 text-start font-medium">
                Dark
              </th>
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
                    {(value, index) => (
                      <td class="py-2">
                        <Swatch token={row.token} scheme={SCHEMES[index]!} value={value()} />
                      </td>
                    )}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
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
