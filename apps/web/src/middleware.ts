import { env } from "virtual:solid-env/server"
import type { StartMiddleware } from "@solidjs/vite-plugin"
import { negotiateLocale } from "./i18n/config.ts"

const isDev = process.env.NODE_ENV !== "production"

const contentSecurityPolicy = (nonce: string) =>
  [
    "default-src 'self'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    isDev ? "style-src 'self' 'unsafe-inline'" : `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    isDev ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "report-uri /api/csp-report",
    "report-to csp",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ")

const securityHeaders: Record<string, string> = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "cross-origin-opener-policy": "same-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  ...(isDev ? {} : { "strict-transport-security": "max-age=31536000" }),
}

const isPagePost = (request: Request) => {
  if (request.method !== "POST") return false
  const { pathname } = new URL(request.url)
  return !pathname.startsWith("/_server") && !pathname.startsWith("/api/")
}

const middleware: StartMiddleware = async (event, next) => {
  if (isPagePost(event.request)) {
    const { pathname, search } = new URL(event.request.url)
    return new Response(null, {
      status: 303,
      headers: { location: `${pathname}${search}`, "cache-control": "no-store" },
    })
  }
  const nonce = crypto.randomUUID().replaceAll("-", "")
  event.nonce = nonce
  event.locals.apiOrigin = env.API_INTERNAL_URL
  const cookieLocale = /(?:^|;\s*)locale=([\w-]+)/.exec(
    event.request.headers.get("cookie") ?? "",
  )?.[1]
  event.locals.locale = negotiateLocale(cookieLocale, event.request.headers.get("accept-language"))

  const response = await next()
  for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value)
  if (response.headers.get("content-type")?.startsWith("text/html")) {
    response.headers.set("content-security-policy", contentSecurityPolicy(nonce))
    response.headers.set("reporting-endpoints", 'csp="/api/csp-report"')
    response.headers.set("cache-control", "private, no-store")
    response.headers.set("vary", "Cookie, Accept-Language")
  }
  return response
}

export default middleware
