import { Schema } from "effect"

export const Flags = Schema.Struct({
  notesSearch: Schema.Boolean,
  notesLayout: Schema.Literals(["list", "grid"]),
})
export type Flags = typeof Flags.Type
export type FlagKey = keyof Flags

export const FlagDefaults: Flags = {
  notesSearch: false,
  notesLayout: "list",
}

const Name = Schema.String.check(
  Schema.isMaxLength(64),
  Schema.isPattern(/^[a-z][a-zA-Z0-9]*(\.[a-z][a-zA-Z0-9]*)*$/),
)

export const FeatureEvent = Schema.Struct({
  feature: Name,
  action: Name,
})
export type FeatureEvent = typeof FeatureEvent.Type
