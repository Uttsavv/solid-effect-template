import { Config, Context, Effect, Layer, Redacted } from "effect"

export class AppConfig extends Context.Service<
  AppConfig,
  {
    readonly env: "development" | "test" | "production"
    readonly port: number
    readonly version: string
    readonly publicUrl: string
    readonly trustedOrigins: ReadonlyArray<string>
    readonly databaseUrl: Redacted.Redacted<string>
    readonly authSecret: Redacted.Redacted<string>
    readonly trustProxy: boolean
    readonly rateLimit: { readonly limit: number; readonly windowSeconds: number }
    readonly otlpEndpoint: string | undefined
    readonly apiDocs: boolean
    readonly flagOverrides: Readonly<Record<string, string>>
  }
>()("app/AppConfig") {
  static readonly layer = Layer.effect(
    AppConfig,
    Effect.gen(function* () {
      const env = yield* Config.Literals(["development", "test", "production"], "NODE_ENV").pipe(
        Config.withDefault("development" as const),
      )
      const port = yield* Config.Port("PORT").pipe(Config.withDefault(3000))
      const version = yield* Config.String("APP_VERSION").pipe(Config.withDefault("dev"))
      const publicUrl = yield* Config.String("PUBLIC_URL").pipe(
        Config.withDefault("http://localhost:5173"),
      )
      const extraOrigins = yield* Config.String("TRUSTED_ORIGINS").pipe(Config.withDefault(""))
      const databaseUrl = yield* Config.Redacted("DATABASE_URL")
      const authSecret = yield* Config.Redacted("BETTER_AUTH_SECRET")
      const trustProxy = yield* Config.Boolean("TRUST_PROXY").pipe(Config.withDefault(false))
      const limit = yield* Config.Int("RATE_LIMIT_MAX").pipe(Config.withDefault(300))
      const windowSeconds = yield* Config.Int("RATE_LIMIT_WINDOW_SECONDS").pipe(
        Config.withDefault(60),
      )
      const apiDocs = yield* Config.Boolean("API_DOCS").pipe(
        Config.withDefault(env !== "production"),
      )
      const flagOverrides = yield* Config.String("FEATURE_FLAGS").pipe(
        Config.withDefault(""),
        Config.map((raw) =>
          Object.fromEntries(
            raw
              .split(",")
              .map((pair) => pair.split("=").map((s) => s.trim()))
              .filter((pair): pair is [string, string] => pair.length === 2 && pair[0] !== ""),
          ),
        ),
      )
      const otlpEndpoint = yield* Config.String("OTEL_EXPORTER_OTLP_ENDPOINT").pipe(Config.option)

      if (!/^[0-9a-f]{64,}$/i.test(Redacted.value(authSecret))) {
        return yield* Effect.die(
          new Error("BETTER_AUTH_SECRET must be at least 64 hex characters: openssl rand -hex 32"),
        )
      }

      return AppConfig.of({
        env,
        port,
        version,
        publicUrl,
        trustedOrigins: [
          publicUrl,
          ...extraOrigins
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        ],
        databaseUrl,
        authSecret,
        trustProxy,
        rateLimit: { limit, windowSeconds },
        apiDocs,
        flagOverrides,
        otlpEndpoint: otlpEndpoint._tag === "Some" ? otlpEndpoint.value : undefined,
      })
    }),
  )
}
