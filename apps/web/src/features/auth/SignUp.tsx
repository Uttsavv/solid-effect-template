import { AccountLimits, SignUpInput } from "@app/contract"
import { useI18n } from "../../i18n/index.tsx"
import { AuthForm } from "./AuthForm.tsx"
import { signUp } from "./client.ts"
import { useAuthMessages } from "./messages.ts"

export function SignUp() {
  const { t } = useI18n()
  const messages = useAuthMessages(t("auth.signUpFailed"))
  const lengths = { min: AccountLimits.passwordMin, max: AccountLimits.passwordMax }
  return (
    <AuthForm
      title={t("auth.signUpTitle")}
      description={t("auth.signUpDescription")}
      submitLabel={t("auth.signUp")}
      schema={SignUpInput}
      messages={{
        name: t("validation.name", { max: AccountLimits.nameMax }),
        email: t("validation.email"),
        password: t("validation.newPassword", lengths),
      }}
      submit={(input) => signUp(input, messages)}
      fields={[
        { name: "name", label: t("auth.name"), autocomplete: "name" },
        { name: "email", label: t("auth.email"), type: "email", autocomplete: "email" },
        {
          name: "password",
          label: t("auth.password"),
          type: "password",
          autocomplete: "new-password",
          description: t("auth.passwordHint", lengths),
        },
      ]}
      footer={{ text: t("auth.haveAccount"), href: "/login", link: t("auth.signIn") }}
    />
  )
}
