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
  { label: "Text on background", fg: "var(--ds-fg)", bg: "var(--ds-bg)", minimum: 4.5 },
  { label: "Text on surface", fg: "var(--ds-fg)", bg: "var(--ds-surface)", minimum: 4.5 },
  { label: "Muted text on background", fg: "var(--ds-muted-fg)", bg: "var(--ds-bg)", minimum: 4.5 },
  { label: "Muted text on muted", fg: "var(--ds-muted-fg)", bg: "var(--ds-muted)", minimum: 4.5 },
  {
    label: "Primary text on background",
    fg: "var(--ds-primary)",
    bg: "var(--ds-bg)",
    minimum: 4.5,
  },
  {
    label: "Text on primary",
    fg: "var(--ds-primary-fg)",
    bg: "var(--ds-primary)",
    minimum: 4.5,
  },
  {
    label: "Text on primary, hovered",
    fg: "var(--ds-primary-fg)",
    bg: "color-mix(in oklab, var(--ds-primary) 85%, var(--ds-bg))",
    minimum: 4.5,
  },
  {
    label: "Destructive text on background",
    fg: "var(--ds-destructive)",
    bg: "var(--ds-bg)",
    minimum: 4.5,
  },
  {
    label: "Destructive button text",
    fg: "var(--ds-destructive)",
    bg: "color-mix(in oklab, var(--ds-destructive) 8%, var(--ds-bg))",
    minimum: 4.5,
  },
  {
    label: "Destructive button text, hovered",
    fg: "var(--ds-destructive)",
    bg: "color-mix(in oklab, var(--ds-destructive) 14%, var(--ds-bg))",
    minimum: 4.5,
  },
  { label: "Success on background", fg: "var(--ds-success)", bg: "var(--ds-bg)", minimum: 3 },
  { label: "Input edge on background", fg: "var(--ds-input)", bg: "var(--ds-bg)", minimum: 3 },
]

function Swatch(props: { token: string; scheme: Scheme; value: string }) {
  return (
    <div class="flex items-center gap-3">
      <span
        class="size-10 shrink-0 rounded-md border border-border"
        style={{ "color-scheme": props.scheme, "background-color": `var(${props.token})` }}
      />
      <code class="font-mono text-xs text-muted-fg">{props.value}</code>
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
      <p class="max-w-prose text-sm text-muted-fg">
        Every colour in <code class="font-mono">packages/ui/src/tokens.css</code>, resolved in both
        themes. Changes on the Rebrand page show here live.
      </p>
      <table class="w-full border-collapse text-sm">
        <caption class="pb-3 text-start font-medium">Contrast</caption>
        <thead>
          <tr class="border-b border-border text-start text-muted-fg">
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
          <tr class="border-b border-border text-muted-fg">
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
                <td class="py-2 font-mono text-xs text-muted-fg">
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
