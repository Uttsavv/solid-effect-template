import { Effect, Layer, Logger, References } from "effect"
import { FetchHttpClient } from "effect/http"
import { OtlpLogger, OtlpSerialization, OtlpTracer } from "effect/observability"
import { RuntimeConfig } from "../config/Runtime.ts"
import { TelemetryConfig } from "../config/Telemetry.ts"

export const ObservabilityLive = Layer.unwrap(
  Effect.gen(function* () {
    const config = yield* RuntimeConfig
    const { otlpEndpoint } = yield* TelemetryConfig
    const logger =
      config.env === "production"
        ? Logger.layer([Logger.consoleJson])
        : Logger.layer([Logger.consolePretty()])
    const level = Layer.succeed(
      References.MinimumLogLevel,
      config.env === "production" ? "Info" : "Debug",
    )
    if (!otlpEndpoint) return Layer.mergeAll(logger, level)

    const resource = {
      serviceName: "api",
      serviceVersion: config.version,
      attributes: { "deployment.environment": config.env },
    }
    const otlp = Layer.mergeAll(
      OtlpTracer.layer({ url: `${otlpEndpoint}/v1/traces`, resource }),
      OtlpLogger.layer({
        url: `${otlpEndpoint}/v1/logs`,
        resource,
        mergeWithExisting: true,
      }),
    ).pipe(Layer.provide(OtlpSerialization.layerJson), Layer.provide(FetchHttpClient.layer))
    return otlp.pipe(Layer.provideMerge(Layer.mergeAll(logger, level)))
  }),
)
