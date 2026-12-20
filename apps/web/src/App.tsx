import "./styles.css"
import { getRequestEvent, isServer } from "@solidjs/web"
import { defaultLocale, type Locale, locales } from "./i18n/config.ts"
import { I18nProvider } from "./i18n/index.tsx"
import { Router } from "./router.ts"
import { Shell } from "./ui/Shell.tsx"

const currentLocale = (): Locale => {
  const value: string | undefined = isServer
    ? getRequestEvent()?.locals.locale
    : document.documentElement.lang
  return (locales as ReadonlyArray<string>).includes(value ?? "")
    ? (value as Locale)
    : defaultLocale
}

export default function App() {
  return (
    <I18nProvider locale={currentLocale()}>
      <Router>{(props) => <Shell>{props.children}</Shell>}</Router>
    </I18nProvider>
  )
}
