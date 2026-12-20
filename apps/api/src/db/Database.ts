import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { sql } from "drizzle-orm"
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres"
import { Context, Effect, Layer, Redacted, Schema } from "effect"
import pg from "pg"
import { DatabaseConfig } from "../config/Database.ts"
import * as schema from "./schema.ts"

export type Db = NodePgDatabase<typeof schema>

export class DatabaseError extends Schema.TaggedError<DatabaseError>()("DatabaseError", {
  operation: Schema.String,
  code: Schema.optional(Schema.String),
  message: Schema.String,
}) {}

const pgCodeOf = (error: unknown): string | undefined => {
  for (let current = error, depth = 0; current && depth < 5; depth++) {
    const code = (current as { code?: unknown }).code
    if (typeof code === "string" && /^[0-9A-Z]{5}$/.test(code)) return code
    current = (current as { cause?: unknown }).cause
  }
  return undefined
}

const toDatabaseError = (operation: string, error: unknown) => {
  const code = pgCodeOf(error)
  return new DatabaseError({
    operation,
    ...(code ? { code } : {}),
    message: code ? `Postgres error ${code}` : "Database call failed",
  })
}

export class Database extends Context.Service<
  Database,
  {
    readonly use: <A>(operation: string, f: (db: Db) => Promise<A>) => Effect.Effect<A>
    readonly ping: Effect.Effect<void, DatabaseError>
    readonly authAdapter: () => ReturnType<typeof drizzleAdapter>
  }
>()("app/Database") {
  static readonly layer = Layer.effect(
    Database,
    Effect.gen(function* () {
      const config = yield* DatabaseConfig
      const pool = yield* Effect.acquireRelease(
        Effect.sync(
          () =>
            new pg.Pool({
              connectionString: Redacted.value(config.url),
              max: 10,
              idleTimeoutMillis: 30_000,
              connectionTimeoutMillis: 5_000,
              statement_timeout: 10_000,
            }),
        ),
        (pool) => Effect.promise(() => pool.end()),
      )
      const db = drizzle(pool, { schema, casing: "snake_case" })

      const attempt = <A>(operation: string, f: (db: Db) => Promise<A>) =>
        Effect.tryPromise({
          try: () => f(db),
          catch: (error) => toDatabaseError(operation, error),
        }).pipe(Effect.withSpan(`db.${operation}`, { attributes: { "db.system": "postgresql" } }))

      return Database.of({
        use: (operation, f) => attempt(operation, f).pipe(Effect.orDie),
        ping: attempt("ping", (db) => db.execute(sql`select 1`)).pipe(
          Effect.timeoutOrElse({
            duration: "2 seconds",
            orElse: () =>
              Effect.fail(new DatabaseError({ operation: "ping", message: "Timed out" })),
          }),
          Effect.asVoid,
        ),
        authAdapter: () =>
          drizzleAdapter(db, {
            provider: "pg",
            schema: {
              user: schema.user,
              session: schema.session,
              account: schema.account,
              verification: schema.verification,
              rateLimit: schema.rateLimit,
            },
          }),
      })
    }),
  )
}
