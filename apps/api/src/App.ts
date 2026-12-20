import { Api } from "@app/contract"
import { Effect, Layer } from "effect"
import { HttpApiBuilder, HttpApiScalar } from "effect/http-api"
import { Auth } from "./auth/Auth.ts"
import { AppConfig } from "./Config.ts"
import { Database } from "./db/Database.ts"
import { AuthenticatedLive } from "./http/Authenticated.ts"
import { AuthRoutes } from "./http/AuthRoutes.ts"
import { CspReportRoute } from "./http/CspReport.ts"
import { EdgeGuardLive, EdgeMiddleware, NotFoundRoute, RateLimiterLive } from "./http/Edge.ts"
import { MeLive, SystemLive } from "./http/Handlers.ts"
import { Notes } from "./notes/Notes.ts"
import { NotesLive } from "./notes/NotesHttp.ts"

export const ApiRoutes = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([SystemLive, MeLive, NotesLive]),
  Layer.provide([AuthenticatedLive, EdgeGuardLive]),
)

export const DocsRoute = Layer.unwrap(
  Effect.map(Effect.service(AppConfig), (config) =>
    config.apiDocs ? HttpApiScalar.layer(Api, { path: "/api/docs" }) : Layer.empty,
  ),
)

export const AppRoutes = Layer.mergeAll(
  ApiRoutes,
  AuthRoutes,
  CspReportRoute,
  DocsRoute,
  NotFoundRoute,
  EdgeMiddleware,
)

export const Services = Layer.mergeAll(Notes.layer, Auth.layer).pipe(
  Layer.provideMerge(Database.layer),
  Layer.provideMerge(RateLimiterLive),
)
