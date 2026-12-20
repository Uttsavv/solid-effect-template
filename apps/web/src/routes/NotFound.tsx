import { Title } from "@solidjs/meta"
import { httpStatus } from "@solidjs/web"
import { useI18n } from "../i18n/index.tsx"

export default function NotFound() {
  const { t } = useI18n()
  httpStatus(404)
  return (
    <section class="flex flex-col gap-2">
      <Title>{t("notFound.title")}</Title>
      <h1 class="text-2xl font-semibold">{t("notFound.title")}</h1>
      <a href="/" class="text-primary underline">
        {t("notFound.home")}
      </a>
    </section>
  )
}
