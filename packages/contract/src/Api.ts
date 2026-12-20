import { Context, Schema } from "effect"
import {
  HttpApi,
  HttpApiEndpoint,
  HttpApiGroup,
  HttpApiMiddleware,
  HttpApiSchema,
  OpenApi,
} from "effect/http-api"
import { CreateNote, CurrentUserView, Note, NoteId, UpdateNote } from "./Domain.ts"
import {
  Forbidden,
  NoteNotFound,
  ServiceUnavailable,
  TooManyRequests,
  Unauthenticated,
} from "./Errors.ts"
import { FeatureEvent, Flags } from "./Flags.ts"

export class CurrentUser extends Context.Service<CurrentUser, CurrentUserView>()(
  "app/CurrentUser",
) {}

export class Authenticated extends HttpApiMiddleware.Service<
  Authenticated,
  { provides: CurrentUser }
>()("app/Authenticated", { error: Unauthenticated }) {}

export class EdgeGuard extends HttpApiMiddleware.Service<EdgeGuard>()("app/EdgeGuard", {
  error: [Forbidden, TooManyRequests],
}) {}

export class SystemApi extends HttpApiGroup.make("system", { topLevel: true })
  .add(
    HttpApiEndpoint.get("health", "/health", {
      success: Schema.Struct({ status: Schema.Literal("ok"), version: Schema.String }),
    }),
    HttpApiEndpoint.get("ready", "/ready", {
      success: Schema.Struct({ status: Schema.Literal("ready") }),
      error: ServiceUnavailable,
    }),
  )
  .annotateMerge(OpenApi.annotations({ title: "System", description: "Liveness and readiness" })) {}

export class MeApi extends HttpApiGroup.make("me")
  .add(HttpApiEndpoint.get("get", "/me", { success: CurrentUserView }))
  .middleware(Authenticated)
  .annotateMerge(OpenApi.annotations({ title: "Account", description: "The signed-in user" })) {}

export class NotesApi extends HttpApiGroup.make("notes")
  .add(
    HttpApiEndpoint.get("list", "/", { success: Schema.Array(Note) }),
    HttpApiEndpoint.post("create", "/", {
      payload: CreateNote,
      success: Note.pipe(HttpApiSchema.status(201)),
    }),
    HttpApiEndpoint.patch("update", "/:id", {
      params: { id: NoteId },
      payload: UpdateNote,
      success: Note,
      error: NoteNotFound,
    }),
    HttpApiEndpoint.delete("remove", "/:id", {
      params: { id: NoteId },
      success: HttpApiSchema.NoContent,
      error: NoteNotFound,
    }),
  )
  .middleware(Authenticated)
  .prefix("/notes")
  .annotateMerge(OpenApi.annotations({ title: "Notes", description: "Example CRUD resource" })) {}

export class FeaturesApi extends HttpApiGroup.make("features")
  .add(
    HttpApiEndpoint.get("flags", "/flags", { success: Flags }),
    HttpApiEndpoint.post("track", "/events", {
      payload: FeatureEvent,
      success: HttpApiSchema.NoContent,
    }),
  )
  .prefix("/features")
  .annotateMerge(
    OpenApi.annotations({
      title: "Features",
      description: "Flag values for the current visitor, and feature usage events",
    }),
  ) {}

export class Api extends HttpApi.make("app")
  .add(SystemApi)
  .add(MeApi)
  .add(NotesApi)
  .add(FeaturesApi)
  .middleware(EdgeGuard)
  .prefix("/api")
  .annotateMerge(OpenApi.annotations({ title: "App API" })) {}
