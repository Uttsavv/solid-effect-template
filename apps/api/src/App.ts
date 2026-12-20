import { Api } from "@app/contract"
import { Effect, Layer } from "effect"
import { HttpApiBuilder, HttpApiScalar } from "effect/http-api"
import { Auth } from "./auth/Auth.ts"
import { Viewer } from "./auth/Viewer.ts"
import { AppConfig } from "./Config.ts"
import { Database } from "./db/Database.ts"
import { FeatureFlags } from "./flags/FeatureFlags.ts"
import { AuthenticatedLive } from "./http/Authenticated.ts"
import { AuthRoutes } from "./http/AuthRoutes.ts"
import { CanonicalLogMiddleware } from "./http/CanonicalLog.ts"
import { FeaturesLive, MeLive, NotesLive, SystemLive } from "./http/Handlers.ts"
import { NotFoundRoute, OriginCheck, RateLimit, SecurityHeaders } from "./http/Security.ts"
import { Notes } from "./notes/Notes.ts"

export const ApiRoutes = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([SystemLive, MeLive, NotesLive, FeaturesLive]),
  Layer.provide(AuthenticatedLive),
)

export const DocsRoute = Layer.unwrap(
  Effect.map(Effect.service(AppConfig), (config) =>
    config.apiDocs ? HttpApiScalar.layer(Api, { path: "/api/docs" }) : Layer.empty,
  ),
)

export const Middleware = Layer.mergeAll(
  CanonicalLogMiddleware,
  SecurityHeaders,
  RateLimit,
  OriginCheck,
)

export const Services = Layer.mergeAll(
  Notes.layer,
  FeatureFlags.layer,
  Viewer.layer.pipe(Layer.provideMerge(Auth.layer)),
).pipe(Layer.provideMerge(Database.layer), Layer.provideMerge(AppConfig.layer))

export const AppRoutes = Layer.mergeAll(ApiRoutes, AuthRoutes, DocsRoute, NotFoundRoute, Middleware)
