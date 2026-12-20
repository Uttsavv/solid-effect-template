import { describe, expect, it } from "vitest"
import { negotiateLocale } from "./config.ts"
import { createI18n } from "./translate.ts"

describe("i18n", () => {
  it("interpolates params and formats numbers", () => {
    const { t } = createI18n("en")
    expect(t("notes.title", { name: "Ada" })).toBe("Ada's notes")
    expect(t("notes.count", { count: 1234 })).toBe("1,234 notes")
    expect(t("notes.count", { count: 1 })).toBe("1 note")
  })

  it("prefers the cookie, then Accept-Language, then the default", () => {
    expect(negotiateLocale("en", "fr")).toBe("en")
    expect(negotiateLocale(undefined, "fr-CA, en-GB;q=0.8")).toBe("en")
    expect(negotiateLocale(undefined, null)).toBe("en")
  })
})
