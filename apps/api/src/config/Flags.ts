import { Config, Context } from "effect"

export class FlagsConfig extends Context.Service<
  FlagsConfig,
  { readonly overrides: Readonly<Record<string, string>> }
>()("app/FlagsConfig") {
  static readonly config = Config.all({
    overrides: Config.String("FEATURE_FLAGS").pipe(
      Config.withDefault(""),
      Config.map((raw) =>
        Object.fromEntries(
          raw
            .split(",")
            .map((pair) => pair.split("=").map((s) => s.trim()))
            .filter((pair): pair is [string, string] => pair.length === 2 && pair[0] !== ""),
        ),
      ),
    ),
  })
}
