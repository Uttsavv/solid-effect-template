import { Config, Context, Option } from "effect"

export class TelemetryConfig extends Context.Service<
  TelemetryConfig,
  { readonly otlpEndpoint: string | undefined }
>()("app/TelemetryConfig") {
  static readonly config = Config.all({
    otlpEndpoint: Config.String("OTEL_EXPORTER_OTLP_ENDPOINT").pipe(
      Config.option,
      Config.map((endpoint) => Option.getOrUndefined(Option.filter(endpoint, (url) => url !== ""))),
    ),
  })
}
