import {
  Api,
  Authenticated,
  CurrentUserView,
  FlagDefaults,
  Unauthenticated,
  UserId,
} from "@app/contract"
import { assert, describe, it, layer } from "@effect/vitest"
import { InMemoryProvider } from "@openfeature/server-sdk"
import { Effect, Layer } from "effect"
import { HttpServer } from "effect/http"
import { HttpApiTest } from "effect/http-api"
import { Viewer } from "../src/auth/Viewer.ts"
import { type Definitions, definitions, rollout } from "../src/flags/definitions.ts"
import { FeatureFlags, toConfiguration } from "../src/flags/FeatureFlags.ts"
import { FeaturesLive } from "../src/http/Handlers.ts"

const withDefinitions = (defs: Definitions, overrides: Record<string, string> = {}) =>
  FeatureFlags.layerProvider(new InMemoryProvider(toConfiguration(defs, overrides)))

describe("toConfiguration", () => {
  it("rejects an override naming a variant that does not exist", () => {
    assert.throws(() => toConfiguration(definitions, { notesSearch: "maybe" }), /no variant/)
  })
})

layer(withDefinitions(definitions))("flags (defaults)", (it) => {
  it.effect("evaluates every flag to its default variant", () =>
    Effect.gen(function* () {
      const flags = yield* FeatureFlags
      assert.deepStrictEqual(yield* flags.evaluate({}), FlagDefaults)
    }),
  )
})

layer(withDefinitions(definitions, { notesSearch: "on", notesLayout: "grid" }))(
  "flags (pinned by FEATURE_FLAGS)",
  (it) => {
    it.effect("uses the pinned variants", () =>
      Effect.gen(function* () {
        const flags = yield* FeatureFlags
        assert.deepStrictEqual(yield* flags.evaluate({ userId: "u1" }), {
          notesSearch: true,
          notesLayout: "grid",
        })
      }),
    )
  },
)

const fullRollout: Definitions = {
  ...definitions,
  notesLayout: { ...definitions.notesLayout, target: rollout("notesLayout", 100, "grid", "list") },
}

layer(withDefinitions(fullRollout))("flags (targeting)", (it) => {
  it.effect("targets signed-in users and leaves anonymous visitors on the default", () =>
    Effect.gen(function* () {
      const flags = yield* FeatureFlags
      assert.strictEqual((yield* flags.evaluate({ userId: "u1" })).notesLayout, "grid")
      assert.strictEqual((yield* flags.evaluate({})).notesLayout, "list")
    }),
  )
})

const alice = new CurrentUserView({
  id: UserId.make("user_alice"),
  email: "alice@example.com",
  name: "Alice",
  emailVerified: true,
})

layer(
  Layer.mergeAll(
    FeaturesLive.pipe(
      Layer.provide(FeatureFlags.layerFixed({ notesSearch: true })),
      Layer.provide(Viewer.layerFixed(alice)),
    ),
    HttpServer.layerServices,
    Layer.succeed(Authenticated, () =>
      Effect.fail(new Unauthenticated({ message: "Sign in required" })),
    ),
  ),
)("features api", (it) => {
  it.effect("serves flags and accepts usage events", () =>
    Effect.gen(function* () {
      const api = yield* HttpApiTest.groups(Api, ["features"])
      const flags = yield* api.features.flags()
      assert.strictEqual(flags.notesSearch, true)
      yield* api.features.track({ payload: { feature: "notes.search", action: "used" } })
      const rejected = yield* api.features
        .track({ payload: { feature: "<script>", action: "used" } })
        .pipe(Effect.flip)
      assert.ok(rejected)
    }),
  )
})
