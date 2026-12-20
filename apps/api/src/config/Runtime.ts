import { Config, Context } from "effect"

export const NodeEnv = Config.Literals(["development", "test", "production"], "NODE_ENV")

export type NodeEnv = Config.Success<typeof NodeEnv>

export class RuntimeConfig extends Context.Service<
  RuntimeConfig,
  { readonly env: NodeEnv; readonly port: number; readonly version: string }
>()("app/RuntimeConfig") {
  static readonly config = Config.all({
    env: NodeEnv,
    port: Config.Port("PORT").pipe(Config.withDefault(3000)),
    version: Config.String("APP_VERSION").pipe(Config.withDefault("dev")),
  })
}
