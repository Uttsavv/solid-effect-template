import { Config, Context, type Redacted, Schema } from "effect"

const AuthSecret = Schema.Redacted(
  Schema.String.check(
    Schema.isPattern(/^[0-9a-f]{64,}$/i, {
      message: "BETTER_AUTH_SECRET must be at least 64 hex characters: openssl rand -hex 32",
    }),
  ),
)

export class AuthConfig extends Context.Service<
  AuthConfig,
  { readonly secret: Redacted.Redacted<string> }
>()("app/AuthConfig") {
  static readonly config = Config.all({ secret: Config.schema(AuthSecret, "BETTER_AUTH_SECRET") })
}
