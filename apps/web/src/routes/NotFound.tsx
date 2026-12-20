import { buttonVariants } from "@app/ui"
import { httpStatus } from "@solidjs/web"
import { useI18n } from "../i18n/index.tsx"
import { PageTitle } from "../ui/PageTitle.tsx"

export default function NotFound() {
  const { t } = useI18n()
  httpStatus(404)
  return (
    <section class="flex flex-col items-start gap-4 pt-6 sm:pt-12">
      <PageTitle>{t("notFound.title")}</PageTitle>
      <h1 class="text-3xl font-semibold tracking-tight">{t("notFound.title")}</h1>
      <a href="/" class={buttonVariants({ variant: "outline" })}>
        {t("notFound.home")}
      </a>
    </section>
  )
}
