import { createServer } from "node:http"
import { NodeHttpServer, NodeRuntime } from "@effect/platform-node"
import { Effect, Layer } from "effect"
import { HttpRouter } from "effect/http"
import { AppRoutes, Services } from "./App.ts"
import { AppConfig } from "./Config.ts"
import { ObservabilityLive } from "./observability/Observability.ts"

const ServerLive = Layer.unwrap(
  Effect.gen(function* () {
    const { port } = yield* AppConfig
    return NodeHttpServer.layer(createServer, { port })
  }),
)

const Main = HttpRouter.serve(AppRoutes, { disableLogger: true }).pipe(
  Layer.provide(ServerLive),
  Layer.provide(Services),
  Layer.provide(ObservabilityLive),
  Layer.provide(AppConfig.layer),
)

Layer.launch(Main).pipe(NodeRuntime.runMain)
