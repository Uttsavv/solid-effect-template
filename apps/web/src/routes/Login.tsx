import { useI18n } from "../i18n/index.tsx"
import { signIn } from "../lib/auth.ts"
import { SignInForm } from "../lib/forms.ts"
import { AuthForm } from "./AuthForm.tsx"

export default function Login() {
  const { t } = useI18n()
  return (
    <AuthForm
      title={t("auth.signInTitle")}
      submitLabel={t("auth.signIn")}
      schema={SignInForm}
      submit={signIn}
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
