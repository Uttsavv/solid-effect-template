import { Shimmer, ThemeToggle } from "@app/ui"
import { useLocation } from "@solidjs/router"
import type { JSX } from "@solidjs/web"
import { createEffect, Errored, Loading } from "solid-js"
import { useI18n } from "../i18n/index.tsx"

const navLink =
  "inline-flex h-8 items-center rounded-md px-3 pointer-coarse:h-11 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground"

function useFocusMainOnNavigate() {
  const location = useLocation()
  createEffect(
    () => location.pathname,
    () => document.getElementById("main")?.focus({ preventScroll: true }),
    { defer: true },
  )
}

export function Shell(props: { children?: JSX.Element }) {
  const { t } = useI18n()
  useFocusMainOnNavigate()
  return (
    <div class="relative flex min-h-dvh flex-col">
      <a
        href="#main"
        target="_self"
        class="absolute -top-20 start-2 z-50 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:top-2"
      >
        {t("app.skipToContent")}
      </a>
      <header class="sticky top-0 z-40 pt-safe-0 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div class="mx-auto flex min-h-14 w-full max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-safe-4 py-2 sm:px-safe-6">
          <nav aria-label={t("nav.label")} class="flex items-center gap-1">
            <a href="/" class={navLink}>
              {t("nav.home")}
            </a>
            <a href="/notes" class={navLink}>
              {t("nav.notes")}
            </a>
          </nav>
          <div class="ms-auto">
            <ThemeToggle
              labels={{
                label: t("theme.label"),
                system: t("theme.system"),
                light: t("theme.light"),
                dark: t("theme.dark"),
                darker: t("theme.darker"),
              }}
            />
          </div>
        </div>
      </header>
      <main
        id="main"
        tabindex="-1"
        class="mx-auto w-full max-w-5xl flex-1 px-safe-4 pt-10 pb-safe-10 focus:outline-none sm:px-safe-6 sm:pt-14 sm:pb-safe-14"
      >
        <Errored
          fallback={(_error, reset) => (
            <div role="alert" class="rounded-lg border border-destructive/40 p-4">
              <p class="font-medium">{t("app.errorTitle")}</p>
              <p class="text-sm text-muted-foreground">{t("app.errorBody")}</p>
              <button
                type="button"
                class="mt-2 min-h-8 text-sm pointer-coarse:min-h-11 font-medium underline-offset-4 hover:underline"
                onClick={reset}
              >
                {t("app.retry")}
              </button>
            </div>
          )}
        >
          <Loading
            fallback={
              <p role="status" class="text-sm">
                <Shimmer>{t("app.loading")}</Shimmer>
              </p>
            }
          >
            {props.children}
          </Loading>
        </Errored>
      </main>
    </div>
  )
}
