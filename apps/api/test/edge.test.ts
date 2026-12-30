import { Api } from "@app/contract"
import { afterAll, describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Logger, Option, References } from "effect"
import { HttpRouter, HttpServer, type HttpServerRequest } from "effect/http"
import { HttpApiBuilder } from "effect/http-api"
import { Viewer } from "../src/auth/Viewer.ts"
import { Database, DatabaseError } from "../src/db/Database.ts"
import { FeatureFlags } from "../src/flags/FeatureFlags.ts"
import { clientIp } from "../src/http/ClientIp.ts"
import { CspReportRoute } from "../src/http/CspReport.ts"
import { EdgeGuardLive, EdgeMiddleware, NotFoundRoute, RateLimiterLive } from "../src/http/Edge.ts"
import { FeaturesLive, MeLive, SystemLive } from "../src/http/Handlers.ts"
import { Notes } from "../src/notes/Notes.ts"
import { NotesLive } from "../src/notes/NotesHttp.ts"
import { alice, SignedInAs, testConfig } from "./support.ts"

type Line = { level: string; annotations: Record<string, unknown> }

const makeApp = (options: { rateLimit?: number; databaseUp?: boolean } = {}) => {
  const lines: Array<Line> = []
  const capture = Logger.layer([
    Logger.make((entry) => {
      lines.push({
        level: entry.logLevel,
        annotations: { ...entry.fiber.getRef(References.CurrentLogAnnotations) },
      })
    }),
  ])
  const database = Layer.succeed(
    Database,
    Database.of({
      use: () => Effect.die("unused"),
      ping:
        options.databaseUp === false
          ? Effect.fail(new DatabaseError({ operation: "ping", message: "down" }))
          : Effect.void,
      authAdapter: () => {
        throw new Error("unused")
      },
    }),
  )
  const api = HttpApiBuilder.layer(Api).pipe(
    Layer.provide([SystemLive, MeLive, NotesLive, FeaturesLive]),
    Layer.provide([SignedInAs(alice), EdgeGuardLive]),
    Layer.provide([Notes.layerMemory, FeatureFlags.layerFixed({}), Viewer.layerFixed(alice)]),
  )
  const crash = HttpRouter.add(
    "GET",
    "/api/crash",
    Effect.die(new Error("Failed query: select * from note\nparams: secret@example.com,hunter2")),
  )
  const app = Layer.mergeAll(api, crash, CspReportRoute, NotFoundRoute, EdgeMiddleware).pipe(
    Layer.provide(RateLimiterLive),
    Layer.provide(database),
    Layer.provide(
      testConfig({
        http: {
          rateLimit: { limit: options.rateLimit ?? 100, windowSeconds: 60 },
          maxBodyBytes: 1024,
        },
      }),
    ),
    Layer.provide(HttpServer.layerServices),
  )
  const web = HttpRouter.toWebHandler(app, {
    disableLogger: true,
    middleware: (effect) => Effect.provide(effect, capture),
  })
  return { ...web, lines }
}

const trusted = { origin: "https://app.example.com", "content-type": "application/json" }

describe("edge middleware", () => {
  const { handler, dispose, lines } = makeApp()
  afterAll(() => dispose())
  const request = (path: string, init: RequestInit = {}) =>
    handler(new Request(`http://localhost${path}`, init))
  const lastLine = () => lines.at(-1)?.annotations ?? {}

  it("allows state changes from a trusted origin", async () => {
    const res = await request("/api/notes", {
      method: "POST",
      headers: trusted,
      body: JSON.stringify({ title: "Hi", body: "" }),
    })
    expect(res.status).toBe(201)
  })

  it("blocks another origin with a contract-shaped Forbidden body", async () => {
    const res = await request("/api/notes", {
      method: "POST",
      headers: { ...trusted, origin: "https://evil.example" },
      body: "{}",
    })
    expect(res.status).toBe(403)
    expect(await res.json()).toEqual({ _tag: "Forbidden", message: "Cross-origin request blocked" })
  })

  it("blocks cross-site requests that omit Origin", async () => {
    const res = await request("/api/notes", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site" },
    })
    expect(res.status).toBe(403)
  })

  it("sets hardening headers and a request id on 404s", async () => {
    const res = await request("/api/missing")
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ _tag: "RouteNotFound", message: "Not found" })
    expect(res.headers.get("content-security-policy")).toContain("default-src 'none'")
    expect(res.headers.get("x-content-type-options")).toBe("nosniff")
    expect(res.headers.get("strict-transport-security")).toContain("max-age=31536000")
    expect(res.headers.get("x-request-id")).toMatch(/^[\w-]{8,}$/)
  })

  it("answers invalid payloads with 400, headers and a warning, not a 500", async () => {
    const res = await request("/api/notes", {
      method: "POST",
      headers: trusted,
      body: JSON.stringify({ title: "", body: "" }),
    })
    expect(res.status).toBe(400)
    expect(res.headers.get("content-security-policy")).toContain("default-src 'none'")
    expect(res.headers.get("x-request-id")).not.toBeNull()
    const line = lines.at(-1)
    expect(line?.level).toBe("Warn")
    expect(line?.annotations.http_status).toBe(400)
    expect(line?.annotations.error).toBeUndefined()
  })

  it("turns defects into a 500 with headers and logs no query parameters", async () => {
    const res = await request("/api/crash")
    expect(res.status).toBe(500)
    expect(res.headers.get("x-content-type-options")).toBe("nosniff")
    const line = lines.at(-1)
    expect(line?.level).toBe("Error")
    expect(String(lastLine().error)).toContain("Failed query: select * from note")
    expect(JSON.stringify(line)).not.toContain("secret@example.com")
    expect(JSON.stringify(line)).not.toContain("hunter2")
  })

  it.each([
    ["not JSON", "{"],
    ["a null legacy report", JSON.stringify({ "csp-report": null })],
    ["a null report body", JSON.stringify([{ type: "csp-violation", body: null }])],
  ])("drops a CSP report that is %s", async (_, body) => {
    const before = lines.length
    const res = await request("/api/csp-report", { method: "POST", headers: trusted, body })
    expect(res.status).toBe(204)
    expect(lines.slice(before).map((line) => line.level)).toEqual(["Info"])
  })

  it("logs the CSP reports it can read next to ones it cannot", async () => {
    const before = lines.length
    const report = {
      documentURL: "https://app.example.com/",
      effectiveDirective: "img-src",
      blockedURL: "https://evil.example/x.png",
    }
    const res = await request("/api/csp-report", {
      method: "POST",
      headers: trusted,
      body: JSON.stringify([{ body: null }, { type: "csp-violation", body: report }]),
    })
    expect(res.status).toBe(204)
    expect(lines[before]?.annotations.csp_reports).toEqual([
      {
        document: "https://app.example.com/",
        directive: "img-src",
        blocked: "https://evil.example/x.png",
      },
    ])
  })

  it("keeps a valid incoming request id", async () => {
    const res = await request("/api/health", { headers: { "x-request-id": "edge-1234abcd" } })
    expect(res.headers.get("x-request-id")).toBe("edge-1234abcd")
  })

  it("reports readiness", async () => {
    expect((await request("/api/ready")).status).toBe(200)
  })
})

describe("readiness", () => {
  it("returns 503 when the database is down", async () => {
    const { handler, dispose } = makeApp({ databaseUp: false })
    const res = await handler(new Request("http://localhost/api/ready"))
    expect(res.status).toBe(503)
    expect(await res.json()).toMatchObject({ _tag: "ServiceUnavailable" })
    await dispose()
  })
})

describe("rate limit", () => {
  it("answers with a contract-shaped TooManyRequests", async () => {
    const { handler, dispose } = makeApp({ rateLimit: 2 })
    const statuses: Array<number> = []
    let last: Response | undefined
    for (let i = 0; i < 3; i++) {
      last = await handler(new Request("http://localhost/api/health"))
      statuses.push(last.status)
    }
    expect(statuses).toEqual([200, 200, 429])
    expect(await last?.json()).toEqual({ _tag: "TooManyRequests", message: "Slow down" })
    await dispose()
  })
})

describe("body size", () => {
  it("rejects bodies over the limit with 413", async () => {
    const { handler, dispose } = makeApp()
    const res = await handler(
      new Request("http://localhost/api/notes", {
        method: "POST",
        headers: trusted,
        body: JSON.stringify({ title: "x", body: "x".repeat(4096) }),
      }),
    )
    expect(res.status).toBe(413)
    await dispose()
  })
})

describe("clientIp", () => {
  const req = (xff: string | undefined) =>
    ({
      headers: xff === undefined ? {} : { "x-forwarded-for": xff },
      remoteAddress: Option.some("10.0.0.2"),
    }) as unknown as HttpServerRequest.HttpServerRequest

  it("ignores X-Forwarded-For unless a proxy is trusted", () => {
    expect(clientIp(req("1.1.1.1"), { trustProxy: false, trustedProxyHops: 1 })).toBe("10.0.0.2")
  })

  it("takes the hop the trusted proxies saw, not the client-supplied leftmost", () => {
    const config = { trustProxy: true, trustedProxyHops: 1 }
    expect(clientIp(req("6.6.6.6, 203.0.113.9"), config)).toBe("203.0.113.9")
    expect(
      clientIp(req("6.6.6.6, 203.0.113.9, 10.0.0.1"), { ...config, trustedProxyHops: 2 }),
    ).toBe("203.0.113.9")
    expect(clientIp(req(undefined), config)).toBe("10.0.0.2")
  })
})
