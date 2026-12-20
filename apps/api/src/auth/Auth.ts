import { AccountLimits } from "@app/contract"
import { betterAuth } from "better-auth"
import { Context, Effect, Layer, Redacted } from "effect"
import { AuthConfig } from "../config/Auth.ts"
import { HttpConfig } from "../config/Http.ts"
import { RuntimeConfig } from "../config/Runtime.ts"
import { Database } from "../db/Database.ts"

const makeAuth = (
  runtime: RuntimeConfig["Service"],
  http: HttpConfig["Service"],
  auth: AuthConfig["Service"],
  database: Database["Service"],
) =>
  betterAuth({
    appName: "App",
    baseURL: http.publicUrl.origin,
    basePath: "/api/auth",
    secret: Redacted.value(auth.secret),
    trustedOrigins: [...http.trustedOrigins],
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
      enabled: runtime.env !== "test",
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
      useSecureCookies: http.secureTransport,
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
      const database = yield* Database
      return makeAuth(yield* RuntimeConfig, yield* HttpConfig, yield* AuthConfig, database)
    }),
  )
}
