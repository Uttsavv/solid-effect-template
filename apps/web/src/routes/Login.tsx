import { createMemo } from "solid-js"
import { redirectIfSignedIn, SignIn } from "../features/auth/index.ts"
import { useI18n } from "../i18n/index.tsx"
import { PageTitle } from "../ui/PageTitle.tsx"

export default function Login() {
  const { t } = useI18n()
  const guest = createMemo(() => redirectIfSignedIn())
  return (
    <>
      <PageTitle>{t("auth.signInTitle")}</PageTitle>
      {guest()}
      <SignIn />
    </>
  )
}
