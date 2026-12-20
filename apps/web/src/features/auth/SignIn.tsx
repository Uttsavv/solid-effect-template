import { SignInInput } from "@app/contract"
import { useI18n } from "../../i18n/index.tsx"
import { AuthForm } from "./AuthForm.tsx"
import { signIn } from "./client.ts"

export function SignIn() {
  const { t } = useI18n()
  return (
    <AuthForm
      title={t("auth.signInTitle")}
      description={t("auth.signInDescription")}
      submitLabel={t("auth.signIn")}
      schema={SignInInput}
      messages={{ email: t("validation.email"), password: t("validation.password") }}
      submit={(input) => signIn(input, t("auth.failed"))}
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
