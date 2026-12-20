import { useI18n } from "../../i18n/index.tsx"
import { AuthForm } from "./AuthForm.tsx"
import { signIn } from "./client.ts"
import { SignInFields } from "./schemas.ts"

export function SignIn() {
  const { t } = useI18n()
  return (
    <AuthForm
      title={t("auth.signInTitle")}
      submitLabel={t("auth.signIn")}
      schema={SignInFields}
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
