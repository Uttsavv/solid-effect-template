import { Api } from "@app/contract"
import { getRequestEvent, isServer } from "@solidjs/web"
import { Cause, Effect, Exit } from "effect"
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http"
import { HttpApiClient } from "effect/http-api"

type TaggedFailure = { readonly _tag: string; readonly message?: string }

export class ApiError extends Error {
  constructor(
    readonly tag: string,
    message: string,
  ) {
    super(message)
  }
}

const forwardedHeaders = ["cookie", "x-forwarded-for", "user-agent", "accept-language"] as const

const socketAddress = (nativeEvent: unknown) =>
  (nativeEvent as { socket?: { remoteAddress?: string } } | undefined)?.socket?.remoteAddress

const requestContext = (): { baseUrl: string; headers: Record<string, string> } => {
  if (!isServer) return { baseUrl: window.location.origin, headers: {} }
  const event = getRequestEvent() as
    | (ReturnType<typeof getRequestEvent> & { nativeEvent?: unknown })
    | undefined
  const headers: Record<string, string> = {}
  for (const name of forwardedHeaders) {
    const value = event?.request.headers.get(name)
    if (value) headers[name] = value
  }
  const ip = socketAddress(event?.nativeEvent)
  if (!headers["x-forwarded-for"] && ip) headers["x-forwarded-for"] = ip
  return { baseUrl: event?.locals.apiOrigin ?? "http://localhost:3000", headers }
}

const toApiError = (cause: Cause.Cause<unknown>) => {
  const error = Cause.squash(cause) as Partial<TaggedFailure> | undefined
  const tag = typeof error?._tag === "string" ? error._tag : "UnknownError"
  return new ApiError(tag, typeof error?.message === "string" ? error.message : tag)
}

export const api = async <A, E>(
  call: (client: HttpApiClient.ForApi<typeof Api>) => Effect.Effect<A, E>,
): Promise<A> => {
  const { baseUrl, headers } = requestContext()
  const program = HttpApiClient.make(Api, {
    baseUrl,
    transformClient: (client) =>
      client.pipe(HttpClient.mapRequest(HttpClientRequest.setHeaders(headers))),
  }).pipe(Effect.flatMap(call), Effect.provide(FetchHttpClient.layer))
  const exit = await Effect.runPromiseExit(program)
  if (Exit.isSuccess(exit)) return exit.value
  throw toApiError(exit.cause)
}
