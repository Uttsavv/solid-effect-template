import AxeBuilder from "@axe-core/playwright"
import { expect, type Page } from "@playwright/test"

const settle = (page: Page) =>
  page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState !== "running" ||
          animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY,
      ),
  )

const scan = async (page: Page) => {
  await settle(page)
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  return violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
  )
}

const primaryActions = (page: Page) =>
  page
    .locator(".cn-button-variant-default, [data-slot=button][data-variant=solid]")
    .filter({ visible: true })
    .allInnerTexts()

export const expectAccessible = async (page: Page) => {
  expect((await primaryActions(page)).length, "one primary action per view").toBeLessThanOrEqual(1)
  const found: Record<string, Array<string>> = {}
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme })
    found[colorScheme] = await scan(page)
  }
  for (const theme of ["light", "dark", "darker"] as const) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value
    }, theme)
    found[`data-theme=${theme}`] = await scan(page)
  }
  await page.evaluate(() => document.documentElement.removeAttribute("data-theme"))
  await page.emulateMedia({ colorScheme: null })
  expect(found).toEqual({
    light: [],
    dark: [],
    "data-theme=light": [],
    "data-theme=dark": [],
    "data-theme=darker": [],
  })
}
