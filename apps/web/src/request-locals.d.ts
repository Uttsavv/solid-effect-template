import type { Locale } from "./i18n/config.ts"

declare module "@solidjs/web" {
  interface RequestEventLocals {
    locale: Locale
    apiOrigin: string
  }
}
