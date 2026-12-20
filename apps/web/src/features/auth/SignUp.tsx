import { useI18n } from "../../i18n/index.tsx"
import { AuthForm } from "./AuthForm.tsx"
import { signUp } from "./client.ts"
import { SignUpFields } from "./schemas.ts"

export function SignUp() {
  const { t } = useI18n()
  return (
    <AuthForm
      title={t("auth.signUpTitle")}
      submitLabel={t("auth.signUp")}
      schema={SignUpFields}
      submit={signUp}
      fields={[
        { name: "name", label: t("auth.name"), autocomplete: "name" },
        { name: "email", label: t("auth.email"), type: "email", autocomplete: "email" },
        {
          name: "password",
          label: t("auth.password"),
          type: "password",
          autocomplete: "new-password",
        },
      ]}
      footer={{ text: t("auth.haveAccount"), href: "/login", link: t("auth.signIn") }}
    />
  )
}
