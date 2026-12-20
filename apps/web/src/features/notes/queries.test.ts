import { afterEach, describe, expect, it, vi } from "vitest"

const { failure } = vi.hoisted(() => ({
  failure: () => Promise.reject(new Error("Transport error")),
}))

vi.mock("@solidjs/router", () => ({ query: (fn: () => unknown) => fn }))
vi.mock("../../lib/api.ts", () => ({ api: failure }))
vi.mock("../auth/index.ts", () => ({
  getCurrentUser: failure,
  requireSignedIn: <A>(request: Promise<A>) => request,
}))

describe("preloadNotes", () => {
  const unhandled: Array<unknown> = []
  const record = (reason: unknown) => unhandled.push(reason)

  afterEach(() => {
    process.off("unhandledRejection", record)
    unhandled.length = 0
  })

  it("leaves no unhandled rejection when the API fails", async () => {
    process.on("unhandledRejection", record)
    const { preloadNotes } = await import("./queries.ts")
    preloadNotes()
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(unhandled).toEqual([])
  })
})
