import { fileURLToPath } from "node:url"
import { NodeRuntime } from "@effect/platform-node"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Config, Data, Effect, Logger, Redacted } from "effect"
import pg from "pg"

class MigrationError extends Data.TaggedError("MigrationError")<{ cause: unknown }> {}

const migrationsFolder = fileURLToPath(new URL("../drizzle", import.meta.url))

const program = Effect.gen(function* () {
  const url = yield* Config.Redacted("DATABASE_URL")
  const pool = yield* Effect.acquireRelease(
    Effect.sync(() => new pg.Pool({ connectionString: Redacted.value(url), max: 1 })),
    (pool) => Effect.promise(() => pool.end()),
  )
  yield* Effect.tryPromise({
    try: () => migrate(drizzle(pool), { migrationsFolder }),
    catch: (cause) => new MigrationError({ cause }),
  })
  yield* Effect.logInfo("migrations applied").pipe(Effect.annotateLogs({ migrationsFolder }))
}).pipe(Effect.scoped)

program.pipe(Effect.provide(Logger.layer([Logger.consoleJson])), NodeRuntime.runMain)
