import { Config, Context, Effect, Layer, Option, type Redacted, Schema } from "effect"

const AuthSecret = Schema.Redacted(
  Schema.String.check(
    Schema.isPattern(/^[0-9a-f]{64,}$/i, {
      message: "BETTER_AUTH_SECRET must be at least 64 hex characters: openssl rand -hex 32",
    }),
  ),
)

export class AppConfig extends Context.Service<
  AppConfig,
  {
    readonly env: "development" | "test" | "production"
    readonly port: number
    readonly version: string
    readonly publicUrl: URL
    readonly trustedOrigins: ReadonlyArray<string>
    readonly secureTransport: boolean
    readonly databaseUrl: Redacted.Redacted<string>
    readonly authSecret: Redacted.Redacted<string>
    readonly trustProxy: boolean
    readonly trustedProxyHops: number
    readonly rateLimit: { readonly limit: number; readonly windowSeconds: number }
    readonly maxBodyBytes: number
    readonly otlpEndpoint: string | undefined
    readonly apiDocs: boolean
    readonly flagOverrides: Readonly<Record<string, string>>
  }
>()("app/AppConfig") {
  static readonly layer = Layer.effect(
    AppConfig,
    Effect.gen(function* () {
      const env = yield* Config.Literals(["development", "test", "production"], "NODE_ENV")
      const port = yield* Config.Port("PORT").pipe(Config.withDefault(3000))
      const version = yield* Config.String("APP_VERSION").pipe(Config.withDefault("dev"))
      const publicUrl = yield* Config.URL("PUBLIC_URL").pipe(
        Config.withDefault(new URL("http://localhost:5173")),
      )
      const extraOrigins = yield* Config.Array(Schema.URL, "TRUSTED_ORIGINS").pipe(
        Config.withDefault([] as ReadonlyArray<URL>),
      )
      const databaseUrl = yield* Config.Redacted("DATABASE_URL")
      const authSecret = yield* Config.schema(AuthSecret, "BETTER_AUTH_SECRET")
      const trustProxy = yield* Config.Boolean("TRUST_PROXY").pipe(Config.withDefault(false))
      const trustedProxyHops = yield* Config.Int("TRUSTED_PROXY_HOPS").pipe(Config.withDefault(1))
      const limit = yield* Config.Int("RATE_LIMIT_MAX").pipe(Config.withDefault(300))
      const windowSeconds = yield* Config.Int("RATE_LIMIT_WINDOW_SECONDS").pipe(
        Config.withDefault(60),
      )
      const maxBodyBytes = yield* Config.Int("MAX_BODY_BYTES").pipe(Config.withDefault(64 * 1024))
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

      return AppConfig.of({
        env,
        port,
        version,
        publicUrl,
        trustedOrigins: [...new Set([publicUrl, ...extraOrigins].map((url) => url.origin))],
        secureTransport: env === "production" || publicUrl.protocol === "https:",
        databaseUrl,
        authSecret,
        trustProxy,
        trustedProxyHops: Math.max(1, trustedProxyHops),
        rateLimit: { limit, windowSeconds },
        maxBodyBytes,
        apiDocs,
        flagOverrides,
        otlpEndpoint: Option.getOrUndefined(otlpEndpoint),
      })
    }),
  )
}
