import { Option } from "effect"
import type { HttpServerRequest } from "effect/http"

export const clientIp = (req: HttpServerRequest.HttpServerRequest, trustProxy: boolean) => {
  if (trustProxy) {
    const forwarded = req.headers["x-forwarded-for"]?.split(",")[0]?.trim()
    if (forwarded) return forwarded
  }
  return Option.getOrElse(req.remoteAddress, () => "unknown")
}
