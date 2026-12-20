import { Title } from "@solidjs/meta"
import { useI18n } from "../i18n/index.tsx"

export function PageTitle(props: { readonly children: string }) {
  const { t } = useI18n()
  return <Title>{t("app.pageTitle", { page: props.children, app: t("app.name") })}</Title>
}
