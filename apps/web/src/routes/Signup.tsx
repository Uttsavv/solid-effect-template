import { Title } from "@solidjs/meta"
import { SignUp } from "../features/auth/index.ts"
import { useI18n } from "../i18n/index.tsx"

export default function Signup() {
  const { t } = useI18n()
  return (
    <>
      <Title>{t("auth.signUpTitle")}</Title>
      <SignUp />
    </>
  )
}
