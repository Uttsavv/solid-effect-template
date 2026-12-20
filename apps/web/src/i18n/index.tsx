import type { JSX } from "@solidjs/web"
import { createContext, useContext } from "solid-js"
import type { Locale } from "./config.ts"
import { createI18n, type I18n } from "./translate.ts"

export type { I18n, MessageKey } from "./translate.ts"

const I18nContext = createContext<I18n>(createI18n("en"))

export function I18nProvider(props: { locale: Locale; children: JSX.Element }) {
  return <I18nContext value={createI18n(props.locale)}>{props.children}</I18nContext>
}

export const useI18n = () => useContext(I18nContext)
