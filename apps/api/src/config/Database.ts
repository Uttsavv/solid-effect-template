import { Config, Context, type Redacted } from "effect"

export class DatabaseConfig extends Context.Service<
  DatabaseConfig,
  { readonly url: Redacted.Redacted<string> }
>()("app/DatabaseConfig") {
  static readonly config = Config.all({ url: Config.Redacted("DATABASE_URL") })
}
