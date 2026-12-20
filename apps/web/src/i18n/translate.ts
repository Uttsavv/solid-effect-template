import type { Locale } from "./config.ts"
import { en, type Messages } from "./messages/en.ts"

const dictionaries: Record<Locale, Messages> = { en }

type Plural = { one?: string; other: string }
type Leaves<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string | Plural
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export type MessageKey = Leaves<Messages>
type Params = Record<string, string | number>

const isPlural = (node: unknown): node is Plural =>
  typeof node === "object" && node !== null && "other" in node

const lookup = (messages: Messages, key: MessageKey) =>
  key
    .split(".")
    .reduce<unknown>((node, part) => (node as Record<string, unknown>)?.[part], messages)

export const createI18n = (locale: Locale) => {
  const messages = dictionaries[locale]
  const number = new Intl.NumberFormat(locale)
  const plural = new Intl.PluralRules(locale)

  const interpolate = (template: string, params: Params) =>
    template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = params[name]
      if (value === undefined) return match
      return typeof value === "number" ? number.format(value) : value
    })

  const t = (key: MessageKey, params: Params = {}) => {
    const node = lookup(messages, key)
    if (typeof node === "string") return interpolate(node, params)
    if (isPlural(node)) {
      const count = Number(params.count ?? 0)
      const form = plural.select(count) as keyof Plural
      return interpolate(node[form] ?? node.other, params)
    }
    return key
  }

  return {
    locale,
    t,
    formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
      new Intl.NumberFormat(locale, options).format(value),
    formatDate: (
      value: Date | string,
      options: Intl.DateTimeFormatOptions = { dateStyle: "medium" },
    ) =>
      new Intl.DateTimeFormat(locale, options).format(
        typeof value === "string" ? new Date(value) : value,
      ),
  }
}

export type I18n = ReturnType<typeof createI18n>
