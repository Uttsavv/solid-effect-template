import { Authenticated, CurrentUser, CurrentUserView, Unauthenticated, UserId } from "@app/contract"
import { Effect, Layer, Redacted } from "effect"
import { AppConfig } from "../src/Config.ts"

export const testConfig = (overrides: Partial<AppConfig["Service"]> = {}) =>
  Layer.succeed(
    AppConfig,
    AppConfig.of({
      env: "production",
      port: 0,
      version: "test",
      publicUrl: new URL("https://app.example.com"),
      trustedOrigins: ["https://app.example.com"],
      secureTransport: true,
      databaseUrl: Redacted.make(process.env.TEST_DATABASE_URL ?? "postgres://unused"),
      authSecret: Redacted.make("0".repeat(64)),
      trustProxy: false,
      trustedProxyHops: 1,
      rateLimit: { limit: 100, windowSeconds: 60 },
      maxBodyBytes: 64 * 1024,
      otlpEndpoint: undefined,
      apiDocs: false,
      flagOverrides: {},
      ...overrides,
    }),
  )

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
