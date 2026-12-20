import { afterAll, describe, expect, it } from "@effect/vitest"
import { Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"
import { Auth } from "../src/auth/Auth.ts"
import { AuthRoutes } from "../src/http/AuthRoutes.ts"
import { RateLimiterLive } from "../src/http/Edge.ts"
import { testConfig } from "./support.ts"

const FakeAuth = Layer.succeed(
  Auth,
  Auth.of({
    handler: async () =>
      new Response(JSON.stringify({ code: "INVALID_EMAIL_OR_PASSWORD" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
  } as unknown as Auth["Service"]),
)

const makeApp = () =>
  HttpRouter.toWebHandler(
    AuthRoutes.pipe(
      Layer.provide([FakeAuth, RateLimiterLive]),
      Layer.provide(testConfig({ http: { trustProxy: true, trustedProxyHops: 1 } })),
      Layer.provide(HttpServer.layerServices),
    ),
    { disableLogger: true },
  )

const signIn = (handler: (request: Request) => Promise<Response>, email: string, ip: string) =>
  handler(
    new Request("http://localhost/api/auth/sign-in/email", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({ email, password: "wrong-password-123" }),
    }),
  ).then((response) => response.status)

describe("sign-in limits", () => {
  const { handler, dispose } = makeApp()
  afterAll(() => dispose())

  it("blocks one client after 10 attempts on an email", async () => {
    const statuses: Array<number> = []
    for (let i = 0; i < 11; i++)
      statuses.push(await signIn(handler, "owner@example.com", "203.0.113.7"))
    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(401))
    expect(statuses[10]).toBe(429)
  })

  it("lets the owner keep signing in from their own address", async () => {
    expect(await signIn(handler, "owner@example.com", "198.51.100.1")).toBe(401)
  })

  it("matches the email however it is typed", async () => {
    expect(await signIn(handler, " OWNER@example.com ", "203.0.113.7")).toBe(429)
  })

  it("caps attempts on one email across many addresses", async () => {
    const statuses: Array<number> = []
    for (let i = 0; i < 101; i++) {
      statuses.push(await signIn(handler, "target@example.com", `192.0.2.${i % 100}`))
    }
    expect(statuses.slice(0, 100).every((status) => status === 401)).toBe(true)
    expect(statuses[100]).toBe(429)
  })
})
