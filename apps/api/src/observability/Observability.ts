import { Effect, Layer, Logger, References } from "effect"
import { FetchHttpClient } from "effect/http"
import { OtlpLogger, OtlpSerialization, OtlpTracer } from "effect/observability"
import { AppConfig } from "../Config.ts"

export const ObservabilityLive = Layer.unwrap(
  Effect.gen(function* () {
    const config = yield* AppConfig
    const logger =
      config.env === "production"
        ? Logger.layer([Logger.consoleJson])
        : Logger.layer([Logger.consolePretty()])
    const level = Layer.succeed(
      References.MinimumLogLevel,
      config.env === "production" ? "Info" : "Debug",
    )
    if (!config.otlpEndpoint) return Layer.mergeAll(logger, level)

    const resource = {
      serviceName: "api",
      serviceVersion: config.version,
      attributes: { "deployment.environment": config.env },
    }
    const otlp = Layer.mergeAll(
      OtlpTracer.layer({ url: `${config.otlpEndpoint}/v1/traces`, resource }),
      OtlpLogger.layer({
        url: `${config.otlpEndpoint}/v1/logs`,
        resource,
        mergeWithExisting: true,
      }),
    ).pipe(Layer.provide(OtlpSerialization.layerJson), Layer.provide(FetchHttpClient.layer))
    return otlp.pipe(Layer.provideMerge(Layer.mergeAll(logger, level)))
  }),
)
