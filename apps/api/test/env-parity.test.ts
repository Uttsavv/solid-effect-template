import { readFileSync } from "node:fs"
import { assert, describe, it } from "@effect/vitest"
import { ConfigProvider, Effect } from "effect"
import { AppConfig } from "../src/config/AppConfig.ts"

const root = new URL("../../../", import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), "utf8")

const keysReadByAppConfig = Effect.gen(function* () {
  const minimal = ConfigProvider.fromEnvRecord({
    NODE_ENV: "production",
    DATABASE_URL: "postgres://unused",
    BETTER_AUTH_SECRET: "0".repeat(64),
  })
  const seen = new Set<string>()
  const recording = ConfigProvider.make((path) => {
    if (typeof path[0] === "string") seen.add(path[0])
    return minimal.load(path)
  })
  yield* Effect.provideService(AppConfig, ConfigProvider.ConfigProvider, recording)
  return seen
})

const envExampleKeys = new Set(
  [...read(".env.example").matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map((match) => match[1]),
)

const block = (source: string, start: RegExp, end: RegExp) => {
  const from = source.search(start)
  const rest = source.slice(from + 1)
  return rest.slice(0, rest.search(end))
}

const compose = read("docker-compose.yml")
const apiServiceKeys = new Set(
  [...block(compose, /^ {2}api:$/m, /^ {2}\w+:$/m).matchAll(/^ {6}([A-Z][A-Z0-9_]*):/gm)].map(
    (match) => match[1],
  ),
)
const apiImageKeys = new Set(
  [...read("infra/docker/api.Dockerfile").matchAll(/\b([A-Z][A-Z0-9_]*)=/g)].map(
    (match) => match[1],
  ),
)
const devCompose = read("docker-compose.dev.yml")
const composeInterpolated = new Set(
  [...`${compose}\n${devCompose}`.matchAll(/\$\{([A-Z][A-Z0-9_]*)/g)].map((match) => match[1]),
)
const envExample = read(".env.example")
const webImageArgs = new Set(
  [...read("infra/docker/web.Dockerfile").matchAll(/^ARG ([A-Z][A-Z0-9_]*)/gm)].map(
    (match) => match[1],
  ),
)
const webBuildArgs = new Set(
  [...block(compose, /^ {2}web:$/m, /^ {2}\w+:$/m).matchAll(/^ {8}([A-Z][A-Z0-9_]*):/gm)].map(
    (match) => match[1],
  ),
)
const webEnvKeys = new Set(
  [...read("apps/web/env.ts").matchAll(/^ {4}([A-Z][A-Z0-9_]*):/gm)].map((match) => match[1]),
)

describe("environment parity", () => {
  it.effect("documents every key the API reads in .env.example", () =>
    Effect.gen(function* () {
      const missing = [...(yield* keysReadByAppConfig)].filter((key) => !envExampleKeys.has(key))
      assert.deepStrictEqual(missing, [])
    }),
  )

  it.effect("passes every key the API reads into the production api container", () =>
    Effect.gen(function* () {
      const missing = [...(yield* keysReadByAppConfig)].filter(
        (key) => !apiServiceKeys.has(key) && !apiImageKeys.has(key),
      )
      assert.deepStrictEqual(missing, [])
    }),
  )

  it("passes every public web key into the web image build", () => {
    const missing = [...webEnvKeys].filter(
      (key) => key?.startsWith("VITE_") && !(webImageArgs.has(key) && webBuildArgs.has(key)),
    )
    assert.deepStrictEqual(missing, [])
  })

  it("points the example DATABASE_URL at the published dev Postgres port", () => {
    const port = /^POSTGRES_PORT=(\d+)$/m.exec(envExample)?.[1]
    const urlPort = /^DATABASE_URL=postgres:\/\/[^@]*@localhost:(\d+)\//m.exec(envExample)?.[1]
    assert.strictEqual(urlPort, port)
    assert.match(devCompose, /127\.0\.0\.1:\$\{POSTGRES_PORT:-(\d+)\}:5432/)
    assert.strictEqual(/\$\{POSTGRES_PORT:-(\d+)\}/.exec(devCompose)?.[1], port)
  })

  it.effect("keeps no stale keys in .env.example", () =>
    Effect.gen(function* () {
      const used = new Set([...(yield* keysReadByAppConfig), ...webEnvKeys, ...composeInterpolated])
      const stale = [...envExampleKeys].filter((key) => key !== undefined && !used.has(key))
      assert.deepStrictEqual(stale, [])
    }),
  )
})
