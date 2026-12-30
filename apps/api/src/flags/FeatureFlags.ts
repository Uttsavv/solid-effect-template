import { type FeatureEvent, FlagDefaults, Flags } from "@app/contract"
import {
  type EvaluationContext,
  type InMemoryFlagConfiguration,
  InMemoryProvider,
  OpenFeature,
  type Provider,
} from "@openfeature/server-sdk"
import { Context, Effect, Layer, Schema } from "effect"
import { FlagsConfig } from "../config/Flags.ts"
import { type Definitions, definitions } from "./definitions.ts"

type Viewer = { readonly userId?: string | undefined }

const DOMAIN = "app"

const contextOf = (viewer: Viewer): EvaluationContext =>
  viewer.userId ? { targetingKey: viewer.userId } : {}

export const toConfiguration = (
  defs: Definitions,
  overrides: Readonly<Record<string, string>>,
): InMemoryFlagConfiguration =>
  Object.fromEntries(
    Object.entries(defs).map(([key, def]) => {
      const pinned = overrides[key]
      if (pinned !== undefined && !(pinned in def.variants)) {
        throw new Error(
          `FEATURE_FLAGS: "${key}" has no variant "${pinned}" (${Object.keys(def.variants).join(", ")})`,
        )
      }
      return [
        key,
        {
          variants: def.variants,
          defaultVariant: pinned ?? def.defaultVariant,
          disabled: false,
          ...(pinned === undefined && def.target ? { contextEvaluator: def.target } : {}),
        },
      ]
    }),
  ) as InMemoryFlagConfiguration

export class FeatureFlags extends Context.Service<
  FeatureFlags,
  {
    readonly evaluate: (viewer: Viewer) => Effect.Effect<Flags>
    readonly track: (event: FeatureEvent, viewer: Viewer) => Effect.Effect<void>
  }
>()("app/FeatureFlags") {
  static readonly layerProvider = (provider: Provider) =>
    Layer.effect(
      FeatureFlags,
      Effect.gen(function* () {
        yield* Effect.acquireRelease(
          Effect.promise(() => OpenFeature.setProviderAndWait(DOMAIN, provider)),
          () => Effect.promise(() => OpenFeature.clearProviders()),
        )
        const client = OpenFeature.getClient(DOMAIN)

        const resolve = (
          key: string,
          fallback: unknown,
          context: EvaluationContext,
        ): Promise<unknown> => {
          if (typeof fallback === "boolean") return client.getBooleanValue(key, fallback, context)
          if (typeof fallback === "number") return client.getNumberValue(key, fallback, context)
          return client.getStringValue(key, String(fallback), context)
        }

        return FeatureFlags.of({
          evaluate: Effect.fn("flags.evaluate")(function* (viewer) {
            const context = contextOf(viewer)
            const entries = yield* Effect.forEach(
              Object.entries(FlagDefaults),
              ([key, fallback]) =>
                Effect.map(
                  Effect.promise(() => resolve(key, fallback, context)),
                  (value) => [key, value] as const,
                ),
              { concurrency: 10 },
            )
            const flags = yield* Schema.decodeUnknownEffect(Flags)(
              Object.fromEntries(entries),
            ).pipe(Effect.orElseSucceed(() => FlagDefaults))
            yield* Effect.annotateCurrentSpan(
              Object.fromEntries(Object.entries(flags).map(([k, v]) => [`flag.${k}`, v])),
            )
            return flags
          }),
          track: (event, viewer) =>
            Effect.sync(() =>
              client.track(`${event.feature}.${event.action}`, contextOf(viewer), {
                feature: event.feature,
                action: event.action,
              }),
            ),
        })
      }),
    )

  static readonly layer = Layer.unwrap(
    Effect.map(Effect.service(FlagsConfig), (config) =>
      FeatureFlags.layerProvider(
        new InMemoryProvider(toConfiguration(definitions, config.overrides)),
      ),
    ),
  )

  static readonly layerFixed = (flags: Partial<Flags> = {}) =>
    Layer.succeed(
      FeatureFlags,
      FeatureFlags.of({
        evaluate: () => Effect.succeed({ ...FlagDefaults, ...flags }),
        track: () => Effect.void,
      }),
    )
}
