import { buttonVariants, cn } from "@app/ui"
import { createMemo, Show } from "solid-js"
import { getSignedInUser } from "../features/auth/index.ts"
import { useI18n } from "../i18n/index.tsx"
import { api } from "../lib/api.ts"
import { PageTitle } from "../ui/PageTitle.tsx"

export default function Home() {
  const { t } = useI18n()
  const health = createMemo(() =>
    api((client) => client.health()).then(
      (value) => value.version,
      () => undefined,
    ),
  )
  const user = createMemo(() => getSignedInUser())

  return (
    <section class="flex max-w-2xl flex-col gap-6 pt-6 sm:pt-12">
      <PageTitle>{t("home.title")}</PageTitle>
      <h1 class="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        {t("home.title")}
      </h1>
      <Show
        when={health()}
        fallback={
          <p class="text-lg text-pretty text-muted-foreground">{t("home.apiUnavailable")}</p>
        }
      >
        {(version) => (
          <p class="text-lg text-pretty text-muted-foreground">
            {t("home.intro", { version: version() })}
          </p>
        )}
      </Show>
      <Show
        when={user()}
        fallback={
          <div class="flex flex-wrap gap-3">
            <a href="/signup" class={cn(buttonVariants({ size: "lg" }), "px-4")}>
              {t("home.signUp")}
            </a>
            <a href="/login" class={cn(buttonVariants({ variant: "outline", size: "lg" }), "px-4")}>
              {t("home.signIn")}
            </a>
          </div>
        }
      >
        {(signedIn) => (
          <div class="flex flex-col items-start gap-3">
            <p class="text-sm text-muted-foreground">
              {t("home.signedIn", { name: signedIn().name })}
            </p>
            <a href="/notes" class={cn(buttonVariants({ size: "lg" }), "px-4")}>
              {t("home.openNotes")}
            </a>
          </div>
        )}
      </Show>
    </section>
  )
}
