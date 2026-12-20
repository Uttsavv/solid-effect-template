import { Api, CurrentUser, ServiceUnavailable } from "@app/contract"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { AppConfig } from "../Config.ts"
import { Database } from "../db/Database.ts"

export const SystemLive = HttpApiBuilder.group(
  Api,
  "system",
  Effect.fn(function* (handlers) {
    const config = yield* AppConfig
    const { ping } = yield* Database
    return handlers.handleAll({
      health: () => Effect.succeed({ status: "ok" as const, version: config.version }),
      ready: () =>
        ping.pipe(
          Effect.as({ status: "ready" as const }),
          Effect.mapError(() => new ServiceUnavailable({ message: "Database unavailable" })),
        ),
    })
  }),
)

export const MeLive = HttpApiBuilder.group(Api, "me", (handlers) =>
  Effect.succeed(handlers.handleAll({ get: () => Effect.service(CurrentUser) })),
)
