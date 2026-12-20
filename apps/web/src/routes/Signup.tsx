import { useI18n } from "../i18n/index.tsx"
import { signUp } from "../lib/auth.ts"
import { SignUpForm } from "../lib/forms.ts"
import { AuthForm } from "./AuthForm.tsx"

export default function Signup() {
  const { t } = useI18n()
  return (
    <AuthForm
      title={t("auth.signUpTitle")}
      submitLabel={t("auth.signUp")}
      schema={SignUpForm}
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
