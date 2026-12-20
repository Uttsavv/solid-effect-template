import { SignInInput } from "@app/contract"
import { useSearchParams } from "@solidjs/router"
import { useI18n } from "../../i18n/index.tsx"
import { AuthForm } from "./AuthForm.tsx"
import { signIn } from "./client.ts"
import { useAuthMessages } from "./messages.ts"
import { signInReason } from "./session.ts"

export function SignIn() {
  const { t } = useI18n()
  const [params] = useSearchParams()
  const notice = () => {
    const reason = signInReason(params.reason)
    if (reason === "required") return t("auth.signInRequired")
    if (reason === "ended") return t("auth.sessionEnded")
    return undefined
  }
  const messages = useAuthMessages(t("auth.failed"))
  return (
    <AuthForm
      title={t("auth.signInTitle")}
      description={t("auth.signInDescription")}
      notice={notice()}
      submitLabel={t("auth.signIn")}
      schema={SignInInput}
      messages={{ email: t("validation.email"), password: t("validation.password") }}
      submit={(input) => signIn(input, messages)}
      fields={[
        { name: "email", label: t("auth.email"), type: "email", autocomplete: "email" },
        {
          name: "password",
          label: t("auth.password"),
          type: "password",
          autocomplete: "current-password",
        },
      ]}
      footer={{ text: t("auth.noAccount"), href: "/signup", link: t("auth.createOne") }}
    />
  )
}
