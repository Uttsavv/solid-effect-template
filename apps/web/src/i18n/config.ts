export const locales = ["en"] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = "en"

const rtlLanguages = new Set(["ar", "fa", "he", "ur"])

export const directionOf = (locale: Locale) =>
  rtlLanguages.has(locale.split("-")[0] ?? locale) ? "rtl" : "ltr"

const isLocale = (value: string): value is Locale =>
  (locales as ReadonlyArray<string>).includes(value)

export const negotiateLocale = (
  cookieLocale: string | undefined,
  acceptLanguage: string | null,
): Locale => {
  if (cookieLocale && isLocale(cookieLocale)) return cookieLocale
  const preferred = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", q = "q=1"] = part.trim().split(";")
      return { tag: tag.toLowerCase(), q: Number(q.split("=")[1] ?? 1) }
    })
    .filter((entry) => entry.tag && entry.q > 0)
    .sort((a, b) => b.q - a.q)
  for (const { tag } of preferred) {
    if (isLocale(tag)) return tag
    const base = tag.split("-")[0] ?? ""
    if (isLocale(base)) return base
  }
  return defaultLocale
}
