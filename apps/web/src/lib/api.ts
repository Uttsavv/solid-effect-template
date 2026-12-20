import { Api } from "@app/contract"
import { getRequestEvent, isServer } from "@solidjs/web"
import { Cause, Context, Effect, Exit, Predicate } from "effect"
import { Cookies, FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http"
import { HttpApiClient } from "effect/http-api"

export class ApiError extends Error {
  constructor(
    readonly tag: string,
    message: string,
  ) {
    super(message)
  }
}

type Call = {
  readonly headers: Record<string, string>
  readonly onSetCookie: (values: ReadonlyArray<string>) => void
}

const CurrentCall = Context.Reference<Call>("app/web/CurrentCall", {
  defaultValue: () => ({ headers: {}, onSetCookie: () => {} }),
})

const forwardedHeaders = [
  "cookie",
  "x-forwarded-for",
  "user-agent",
  "accept-language",
  "x-request-id",
  "traceparent",
  "tracestate",
] as const

const SERVER_TIMEOUT = "5 seconds"
const BROWSER_TIMEOUT = "15 seconds"

type ServerEvent = NonNullable<ReturnType<typeof getRequestEvent>> & {
  nativeEvent?: { socket?: { remoteAddress?: string } }
  response?: { headers: Headers; committed?: boolean }
}

const serverCall = (event: ServerEvent | undefined): Call => {
  const headers: Record<string, string> = {}
  for (const name of forwardedHeaders) {
    const value = event?.request.headers.get(name)
    if (value) headers[name] = value
  }
  const ip = event?.nativeEvent?.socket?.remoteAddress
  if (!headers["x-forwarded-for"] && ip) headers["x-forwarded-for"] = ip
  return {
    headers,
    onSetCookie: (values) => {
      const response = event?.response
      if (!response || response.committed) return
      for (const value of values) response.headers.append("set-cookie", value)
    },
  }
}

const makeClient = (baseUrl: string) =>
  HttpApiClient.make(Api, {
    baseUrl,
    transformClient: (client) =>
      client.pipe(
        HttpClient.mapRequestEffect((request) =>
          Effect.map(Effect.service(CurrentCall), (call) =>
            HttpClientRequest.setHeaders(request, call.headers),
          ),
        ),
        HttpClient.tap((response) =>
          Effect.flatMap(Effect.service(CurrentCall), (call) =>
            Effect.sync(() => {
              const values = Cookies.toSetCookieHeaders(response.cookies)
              if (values.length > 0) call.onSetCookie(values)
            }),
          ),
        ),
      ),
  }).pipe(Effect.provide(FetchHttpClient.layer))

type Client = Effect.Success<ReturnType<typeof makeClient>>

const clients = new Map<string, Promise<Client>>()

const clientFor = (baseUrl: string) => {
  let client = clients.get(baseUrl)
  if (!client) {
    client = Effect.runPromise(makeClient(baseUrl))
    clients.set(baseUrl, client)
  }
  return client
}

const tagOf = (error: unknown) =>
  Predicate.hasProperty(error, "_tag") && Predicate.isString(error._tag) ? error._tag : undefined

const messageOf = (error: unknown) =>
  Predicate.hasProperty(error, "message") && Predicate.isString(error.message)
    ? error.message
    : undefined

const toApiError = (cause: Cause.Cause<unknown>) => {
  const error = Cause.squash(cause)
  const tag = tagOf(error) ?? "UnknownError"
  return new ApiError(tag, messageOf(error) ?? tag)
}

export const api = async <A, E>(call: (client: Client) => Effect.Effect<A, E>): Promise<A> => {
  const event = isServer ? (getRequestEvent() as ServerEvent | undefined) : undefined
  const baseUrl = isServer
    ? (event?.locals.apiOrigin ?? "http://localhost:3000")
    : window.location.origin
  const client = await clientFor(baseUrl)
  const program = call(client).pipe(
    Effect.timeout(isServer ? SERVER_TIMEOUT : BROWSER_TIMEOUT),
    Effect.provideService(CurrentCall, isServer ? serverCall(event) : CurrentCall.defaultValue()),
  )
  const exit = await Effect.runPromiseExit(
    program,
    event?.request.signal ? { signal: event.request.signal } : undefined,
  )
  if (Exit.isSuccess(exit)) return exit.value
  throw toApiError(exit.cause)
}
