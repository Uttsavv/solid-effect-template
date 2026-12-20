import { Authenticated, CurrentUser, CurrentUserView, Unauthenticated, UserId } from "@app/contract"
import { Effect, Layer, Redacted } from "effect"
import { type AppConfig, provideAppConfig } from "../src/config/AppConfig.ts"

type Overrides = { readonly [K in keyof AppConfig]?: Partial<AppConfig[K]> }

export const testConfig = (overrides: Overrides = {}) =>
  provideAppConfig({
    runtime: { env: "production", port: 0, version: "test", ...overrides.runtime },
    http: {
      publicUrl: new URL("https://app.example.com"),
      trustedOrigins: ["https://app.example.com"],
      secureTransport: true,
      trustProxy: false,
      trustedProxyHops: 1,
      rateLimit: { limit: 100, windowSeconds: 60 },
      maxBodyBytes: 64 * 1024,
      apiDocs: false,
      ...overrides.http,
    },
    database: {
      url: Redacted.make(process.env.TEST_DATABASE_URL ?? "postgres://unused"),
      ...overrides.database,
    },
    auth: { secret: Redacted.make("0".repeat(64)), ...overrides.auth },
    telemetry: { otlpEndpoint: undefined, ...overrides.telemetry },
    flags: { overrides: {}, ...overrides.flags },
  })
export const user = (id: string, name: string) =>
  new CurrentUserView({
    id: UserId.make(id),
    email: `${id}@example.com`,
    name,
    emailVerified: true,
  })

export const alice = user("user_alice", "Alice")
export const bob = user("user_bob", "Bob")

export const SignedInAs = (current: CurrentUserView) =>
  Layer.succeed(Authenticated, (httpEffect) =>
    Effect.provideService(httpEffect, CurrentUser, current),
  )

export const SignedOut = Layer.succeed(Authenticated, () =>
  Effect.fail(new Unauthenticated({ message: "Sign in required" })),
)
