import { Title } from "@solidjs/meta"
import { createMemo, Show } from "solid-js"
import { useI18n } from "../i18n/index.tsx"
import { api } from "../lib/api.ts"

export default function Home() {
  const { t } = useI18n()
  const health = createMemo(() =>
    api((client) => client.health()).then(
      (value) => value.version,
      () => undefined,
    ),
  )

  return (
    <section class="flex flex-col gap-4">
      <Title>{t("home.title")}</Title>
      <h1 class="text-3xl font-semibold tracking-tight">{t("home.title")}</h1>
      <Show when={health()} fallback={<p class="text-muted-fg">{t("home.apiUnavailable")}</p>}>
        {(version) => <p class="text-muted-fg">{t("home.intro", { version: version() })}</p>}
      </Show>
      <div class="flex gap-3">
        <a
          href="/signup"
          class="inline-flex min-h-10 items-center rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-fg"
        >
          {t("home.signUp")}
        </a>
        <a
          href="/login"
          class="inline-flex min-h-10 items-center rounded-md border border-border px-3 py-2 text-sm font-medium"
        >
          {t("home.signIn")}
        </a>
      </div>
    </section>
  )
}
