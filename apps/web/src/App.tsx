import "./styles.css"
import { ThemeToggle } from "@app/ui"
import { useLocation } from "@solidjs/router"
import { getRequestEvent, isServer } from "@solidjs/web"
import { createEffect, Errored, Loading } from "solid-js"
import { defaultLocale, type Locale, locales } from "./i18n/config.ts"
import { I18nProvider, useI18n } from "./i18n/index.tsx"
import { Router } from "./router.ts"

const currentLocale = (): Locale => {
  const value: string | undefined = isServer
    ? getRequestEvent()?.locals.locale
    : document.documentElement.lang
  return (locales as ReadonlyArray<string>).includes(value ?? "")
    ? (value as Locale)
    : defaultLocale
}

const navLink =
  "inline-flex min-h-10 items-center text-muted-fg hover:text-fg aria-[current=page]:text-fg aria-[current=page]:underline"

function useFocusMainOnNavigate() {
  const location = useLocation()
  createEffect(
    () => location.pathname,
    () => document.getElementById("main")?.focus({ preventScroll: true }),
    { defer: true },
  )
}

function Shell(props: { children?: import("@solidjs/web").JSX.Element }) {
  const { t } = useI18n()
  useFocusMainOnNavigate()
  return (
    <div class="relative mx-auto flex min-h-dvh max-w-3xl flex-col gap-8 px-4 py-6">
      <a
        href="#main"
        target="_self"
        class="absolute -top-20 left-2 z-50 rounded-md bg-primary px-3 py-2 text-primary-fg focus:top-2"
      >
        {t("app.skipToContent")}
      </a>
      <header class="flex items-center justify-between gap-4">
        <nav aria-label={t("nav.label")} class="flex items-center gap-4 text-sm font-medium">
          <a href="/" class={navLink}>
            {t("nav.home")}
          </a>
          <a href="/notes" class={navLink}>
            {t("nav.notes")}
          </a>
        </nav>
        <ThemeToggle
          labels={{
            label: t("theme.label"),
            system: t("theme.system"),
            light: t("theme.light"),
            dark: t("theme.dark"),
          }}
        />
      </header>
      <main id="main" tabindex="-1" class="flex-1 focus:outline-none">
        <Errored
          fallback={(_error, reset) => (
            <div role="alert" class="rounded-md border border-destructive p-4">
              <p class="font-medium">{t("app.errorTitle")}</p>
              <p class="text-sm text-muted-fg">{t("app.errorBody")}</p>
              <button type="button" class="mt-2 min-h-10 underline" onClick={reset}>
                {t("app.retry")}
              </button>
            </div>
          )}
        >
          <Loading fallback={<p class="text-muted-fg">{t("app.loading")}</p>}>
            {props.children}
          </Loading>
        </Errored>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <I18nProvider locale={currentLocale()}>
      <Router>{(props) => <Shell>{props.children}</Shell>}</Router>
    </I18nProvider>
  )
}
