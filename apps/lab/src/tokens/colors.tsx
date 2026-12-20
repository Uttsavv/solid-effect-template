import { createMemo, For } from "solid-js"
import type { Story } from "../catalog.ts"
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
    <div class="grid gap-8">
      <p class="max-w-prose text-sm text-muted-foreground">
        Every colour in <code class="font-mono">packages/ui/src/tokens.css</code>, resolved in both
        themes. Changes on the Rebrand page show here live.
      </p>
      <table class="w-full border-collapse text-sm">
        <caption class="pb-3 text-start font-medium">Contrast</caption>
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
      <table class="w-full border-collapse text-sm">
        <caption class="pb-3 text-start font-medium">Colour tokens</caption>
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
    </div>
  )
}

export default { group: "Tokens", title: "Colours", view: Colors } satisfies Story
