import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Context, Effect, Layer, Redacted, Schema } from "effect"
import pg from "pg"
import { AppConfig } from "../Config.ts"
import * as schema from "./schema.ts"

export type Db = NodePgDatabase<typeof schema>

export class DatabaseError extends Schema.TaggedError<DatabaseError>()("DatabaseError", {
  operation: Schema.String,
  cause: Schema.Defect(),
}) {}

export class Database extends Context.Service<
  Database,
  {
    readonly db: Db
    readonly pool: pg.Pool
    readonly use: <A>(
      operation: string,
      f: (db: Db) => Promise<A>,
    ) => Effect.Effect<A, DatabaseError>
  }
>()("app/Database") {
  static readonly layer = Layer.effect(
    Database,
    Effect.gen(function* () {
      const config = yield* AppConfig
      const pool = yield* Effect.acquireRelease(
        Effect.sync(
          () =>
            new pg.Pool({
              connectionString: Redacted.value(config.databaseUrl),
              max: 10,
              idleTimeoutMillis: 30_000,
              statement_timeout: 10_000,
            }),
        ),
        (pool) => Effect.promise(() => pool.end()),
      )
      const db = drizzle(pool, { schema, casing: "snake_case" })

      const use = <A>(operation: string, f: (db: Db) => Promise<A>) =>
        Effect.tryPromise({
          try: () => f(db),
          catch: (cause) => new DatabaseError({ operation, cause }),
        }).pipe(Effect.withSpan(`db.${operation}`, { attributes: { "db.system": "postgresql" } }))

      return Database.of({ db, pool, use })
    }),
  )
}
