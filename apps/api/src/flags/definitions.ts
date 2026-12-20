import type { Flags } from "@app/contract"
import type { EvaluationContext } from "@openfeature/server-sdk"

export type Definition<V> = {
  readonly variants: Readonly<Record<string, V>>
  readonly defaultVariant: string
  readonly target?: (context: EvaluationContext) => string
}

export type Definitions = { readonly [K in keyof Flags]: Definition<Flags[K]> }

const bucket = (seed: string) => {
  let hash = 0x811c9dc5
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0) % 100
}

export const rollout =
  (flag: string, percent: number, on: string, off: string) => (context: EvaluationContext) =>
    context.targetingKey && bucket(`${flag}:${context.targetingKey}`) < percent ? on : off

export const definitions: Definitions = {
  notesSearch: {
    variants: { on: true, off: false },
    defaultVariant: "off",
  },
  notesLayout: {
    variants: { list: "list", grid: "grid" },
    defaultVariant: "list",
    target: rollout("notesLayout", 0, "grid", "list"),
  },
}
