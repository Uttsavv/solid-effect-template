import { Config, Context, Effect, Layer } from "effect"
import { AuthConfig } from "./Auth.ts"
import { DatabaseConfig } from "./Database.ts"
import { FlagsConfig } from "./Flags.ts"
import { HttpConfig } from "./Http.ts"
import { RuntimeConfig } from "./Runtime.ts"
import { TelemetryConfig } from "./Telemetry.ts"

export const AppConfig = Config.all({
  runtime: RuntimeConfig.config,
  http: HttpConfig.config,
  database: DatabaseConfig.config,
  auth: AuthConfig.config,
  telemetry: TelemetryConfig.config,
  flags: FlagsConfig.config,
})

export type AppConfig = Config.Success<typeof AppConfig>

export type AppConfigServices =
  RuntimeConfig | HttpConfig | DatabaseConfig | AuthConfig | TelemetryConfig | FlagsConfig

export const provideAppConfig = (config: AppConfig): Layer.Layer<AppConfigServices> =>
  Layer.succeedContext(
    Context.make(RuntimeConfig, config.runtime).pipe(
      Context.add(HttpConfig, config.http),
      Context.add(DatabaseConfig, config.database),
      Context.add(AuthConfig, config.auth),
      Context.add(TelemetryConfig, config.telemetry),
      Context.add(FlagsConfig, config.flags),
    ),
  )

export const AppConfigLive = Layer.unwrap(Effect.map(AppConfig, provideAppConfig))
