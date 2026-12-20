import { env } from "virtual:solid-env/client"
import { themeBootScript } from "@app/ui"
import { getRequestEvent, HydrationScript, type JSX } from "@solidjs/web"
import { defaultLocale, directionOf, type Locale } from "./i18n/config.ts"

const scriptNonce = () => {
  const nonce = getRequestEvent()?.nonce
  if (typeof nonce === "string") return nonce
  return nonce?.script || undefined
}

export default function Document(props: { children?: JSX.Element }) {
  const nonce = scriptNonce()
  const locale: Locale = getRequestEvent()?.locals.locale ?? defaultLocale
  return (
    <html lang={locale} dir={directionOf(locale)}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="color-scheme" content="light dark" />
        <title>{env.VITE_APP_NAME}</title>
        <script nonce={nonce} innerHTML={themeBootScript} />
        <HydrationScript {...(nonce ? { nonce } : {})} />
      </head>
      <body class="style-vega min-h-dvh bg-background text-foreground antialiased">
        {props.children}
      </body>
    </html>
  )
}
