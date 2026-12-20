import { Option } from "effect"
import type { HttpServerRequest } from "effect/http"

export const clientIp = (
  req: HttpServerRequest.HttpServerRequest,
  proxy: { readonly trustProxy: boolean; readonly trustedProxyHops: number },
) => {
  const peer = Option.getOrElse(req.remoteAddress, () => "unknown")
  if (!proxy.trustProxy) return peer
  const hops = (req.headers["x-forwarded-for"] ?? "")
    .split(",")
    .map((hop) => hop.trim())
    .filter(Boolean)
  return hops[hops.length - proxy.trustedProxyHops] ?? hops[0] ?? peer
}
