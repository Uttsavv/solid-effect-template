import { Config, Context, Schema } from "effect"
import { NodeEnv } from "./Runtime.ts"

export class HttpConfig extends Context.Service<
  HttpConfig,
  {
    readonly publicUrl: URL
    readonly trustedOrigins: ReadonlyArray<string>
    readonly secureTransport: boolean
    readonly trustProxy: boolean
    readonly trustedProxyHops: number
    readonly rateLimit: { readonly limit: number; readonly windowSeconds: number }
    readonly maxBodyBytes: number
    readonly apiDocs: boolean
  }
>()("app/HttpConfig") {
  static readonly config = Config.all({
    env: NodeEnv,
    publicUrl: Config.URL("PUBLIC_URL").pipe(Config.withDefault(new URL("http://localhost:5173"))),
    extraOrigins: Config.Array(Schema.URL, "TRUSTED_ORIGINS").pipe(
      Config.withDefault([] as ReadonlyArray<URL>),
    ),
    trustProxy: Config.Boolean("TRUST_PROXY").pipe(Config.withDefault(false)),
    trustedProxyHops: Config.Int("TRUSTED_PROXY_HOPS").pipe(Config.withDefault(1)),
    limit: Config.Int("RATE_LIMIT_MAX").pipe(Config.withDefault(300)),
    windowSeconds: Config.Int("RATE_LIMIT_WINDOW_SECONDS").pipe(Config.withDefault(60)),
    maxBodyBytes: Config.Int("MAX_BODY_BYTES").pipe(Config.withDefault(64 * 1024)),
    apiDocs: Config.Boolean("API_DOCS").pipe(Config.option),
  }).pipe(
    Config.map((raw): HttpConfig["Service"] => ({
      publicUrl: raw.publicUrl,
      trustedOrigins: [...new Set([raw.publicUrl, ...raw.extraOrigins].map((url) => url.origin))],
      secureTransport: raw.env === "production" || raw.publicUrl.protocol === "https:",
      trustProxy: raw.trustProxy,
      trustedProxyHops: Math.max(1, raw.trustedProxyHops),
      rateLimit: { limit: raw.limit, windowSeconds: raw.windowSeconds },
      maxBodyBytes: raw.maxBodyBytes,
      apiDocs: raw.apiDocs._tag === "Some" ? raw.apiDocs.value : raw.env !== "production",
    })),
  )
}
