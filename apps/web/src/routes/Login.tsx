import { Title } from "@solidjs/meta"
import { SignIn } from "../features/auth/index.ts"
import { useI18n } from "../i18n/index.tsx"

export default function Login() {
  const { t } = useI18n()
  return (
    <>
      <Title>{t("auth.signInTitle")}</Title>
      <SignIn />
    </>
  )
}
