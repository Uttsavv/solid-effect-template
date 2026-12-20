import { useI18n } from "../../i18n/index.tsx"
import type { AuthMessages } from "./client.ts"

export const useAuthMessages = (failed: string): AuthMessages => {
  const { t } = useI18n()
  return {
    failed,
    invalidCredentials: t("auth.invalidCredentials"),
    emailTaken: t("auth.emailTaken"),
    tooManyAttempts: t("auth.tooManyAttempts"),
  }
}
