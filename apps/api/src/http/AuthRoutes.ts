import { Effect } from "effect"
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http"
import { Auth } from "../auth/Auth.ts"
import { AppConfig } from "../Config.ts"
import { CanonicalLog } from "./CanonicalLog.ts"
import { clientIp } from "./ClientIp.ts"

export const AuthRoutes = HttpRouter.use((router) =>
  Effect.gen(function* () {
    const auth = yield* Auth
    const config = yield* AppConfig
    yield* router.add("*", "/api/auth/*", (req) =>
      Effect.gen(function* () {
        yield* CanonicalLog.annotate({ route: "better-auth" })
        const webRequest = yield* HttpServerRequest.toWeb(req)
        webRequest.headers.set("x-forwarded-for", clientIp(req, config.trustProxy))
        const response = yield* Effect.promise(() => auth.handler(webRequest))
        return HttpServerResponse.fromWeb(response)
      }),
    )
  }),
)
