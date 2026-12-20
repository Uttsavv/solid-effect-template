import { describe, expect, it } from "@effect/vitest"
import { Layer, Redacted } from "effect"
import { HttpRouter, HttpServerResponse } from "effect/http"
import { AppConfig } from "../src/Config.ts"
import { NotFoundRoute, OriginCheck, SecurityHeaders } from "../src/http/Security.ts"

const config = Layer.succeed(
  AppConfig,
  AppConfig.of({
    env: "production",
    port: 0,
    version: "test",
    publicUrl: "https://app.example.com",
    trustedOrigins: ["https://app.example.com"],
    databaseUrl: Redacted.make("unused"),
    authSecret: Redacted.make("unused"),
    trustProxy: false,
    rateLimit: { limit: 100, windowSeconds: 60 },
    otlpEndpoint: undefined,
    apiDocs: false,
    flagOverrides: {},
  }),
)

const app = Layer.mergeAll(
  HttpRouter.add("POST", "/api/things", HttpServerResponse.text("ok")),
  NotFoundRoute,
  SecurityHeaders,
  OriginCheck,
).pipe(Layer.provide(config))

const { handler, dispose } = HttpRouter.toWebHandler(app, { disableLogger: true })
const post = (headers: Record<string, string>) =>
  handler(new Request("http://localhost/api/things", { method: "POST", headers }))

describe("security middleware", () => {
  it("allows state changes from a trusted origin", async () => {
    expect((await post({ origin: "https://app.example.com" })).status).toBe(200)
  })

  it("blocks state changes from another origin", async () => {
    expect((await post({ origin: "https://evil.example" })).status).toBe(403)
  })

  it("blocks cross-site requests that omit Origin", async () => {
    expect((await post({ "sec-fetch-site": "cross-site" })).status).toBe(403)
  })

  it("sets hardening headers, including on 404s", async () => {
    const res = await handler(new Request("http://localhost/api/missing"))
    expect(res.status).toBe(404)
    expect(res.headers.get("content-security-policy")).toContain("default-src 'none'")
    expect(res.headers.get("x-content-type-options")).toBe("nosniff")
    expect(res.headers.get("strict-transport-security")).toBe("max-age=31536000")
    await dispose()
  })
})
