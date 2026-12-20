import { createMemo } from "solid-js"
import { redirectIfSignedIn, SignUp } from "../features/auth/index.ts"
import { useI18n } from "../i18n/index.tsx"
import { PageTitle } from "../ui/PageTitle.tsx"

export default function Signup() {
  const { t } = useI18n()
  const guest = createMemo(() => redirectIfSignedIn())
  return (
    <>
      <PageTitle>{t("auth.signUpTitle")}</PageTitle>
      {guest()}
      <SignUp />
    </>
  )
}
