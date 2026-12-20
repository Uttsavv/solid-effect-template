import { AccountLimits } from "@app/contract"
import { betterAuth } from "better-auth"
import { Context, Effect, Layer, Redacted } from "effect"
import { AppConfig } from "../Config.ts"
import { Database } from "../db/Database.ts"

const makeAuth = (config: AppConfig["Service"], database: Database["Service"]) =>
  betterAuth({
    appName: "App",
    baseURL: config.publicUrl.origin,
    basePath: "/api/auth",
    secret: Redacted.value(config.authSecret),
    trustedOrigins: [...config.trustedOrigins],
    database: database.authAdapter(),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: AccountLimits.passwordMin,
      maxPasswordLength: AccountLimits.passwordMax,
      requireEmailVerification: false,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 60 * 5 },
    },
    rateLimit: {
      enabled: config.env !== "test",
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/sign-up/email": { window: 60, max: 3 },
      },
    },
    advanced: {
      cookiePrefix: "app",
      useSecureCookies: config.secureTransport,
      defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
      ipAddress: { ipAddressHeaders: ["x-forwarded-for"] },
    },
    telemetry: { enabled: false },
  })

export type BetterAuth = ReturnType<typeof makeAuth>

export class Auth extends Context.Service<Auth, BetterAuth>()("app/Auth") {
  static readonly layer = Layer.effect(
    Auth,
    Effect.gen(function* () {
      const config = yield* AppConfig
      const database = yield* Database
      return makeAuth(config, database)
    }),
  )
}
