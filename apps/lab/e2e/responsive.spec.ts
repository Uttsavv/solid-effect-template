import { readdirSync } from "node:fs"
import { devices, expect, type Page, test } from "@playwright/test"

const { defaultBrowserType: _, ...phone } = devices["Pixel 7"]
test.use({ ...phone })

const pages = (dir: string) =>
  readdirSync(new URL(`../src/${dir}`, import.meta.url))
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.replace(/\.tsx$/, ""))

const ids = ["theme", "foundations", "components", "patterns"].flatMap(pages)

const MIN = 44

const smallTargets = async (page: Page) => {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState !== "running" ||
          animation.effect?.getTiming().iterations === Number.POSITIVE_INFINITY,
      ),
  )
  return page.evaluate((min) => {
    const selector = [
      "button",
      "a[href]",
      "input:not([type=hidden])",
      "select",
      "textarea",
      "summary",
      "[role=button]",
      "[role=checkbox]",
      "[role=switch]",
      "[role=radio]",
      "[role=tab]",
      "[role=menuitem]",
      "[role=option]",
      "[role=combobox]",
      "[data-slot=slider-thumb]",
    ].join(",")
    const main = document.querySelector("main")
    if (!main) return ["no main landmark"]
    const found: string[] = []
    const reach = min / 2 - 1.5
    for (const el of main.querySelectorAll<HTMLElement>(selector)) {
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      const rect = el.getBoundingClientRect()
      if (rect.width < 2 || rect.height < 2) continue
      if (el.tagName === "A" && getComputedStyle(el).display === "inline") continue
      el.scrollIntoView({ block: "center", inline: "center" })
      const box = el.getBoundingClientRect()
      const x = box.left + box.width / 2
      const y = box.top + box.height / 2
      const label = el.closest("label")
      const owns = (target: Element | null) =>
        !!target && (el.contains(target) || target.contains(el) || !!label?.contains(target))
      const misses = [
        [x - reach, y],
        [x + reach, y],
        [x, y - reach],
        [x, y + reach],
      ].filter(([px = 0, py = 0]) => !owns(document.elementFromPoint(px, py)))
      if (misses.length > 0) {
        const name = el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 30) ?? ""
        const slot = el.dataset.slot ? `[data-slot=${el.dataset.slot}]` : ""
        found.push(
          `${el.tagName.toLowerCase()}${slot} "${name}" ${Math.round(box.width)}x${Math.round(box.height)}`,
        )
      }
    }
    return found
  }, MIN)
}

test("a phone matches the coarse pointer and has no hover", async ({ page }) => {
  await page.goto("/")
  const media = await page.evaluate(() => ({
    coarse: matchMedia("(pointer: coarse)").matches,
    hover: matchMedia("(hover: hover)").matches,
  }))
  expect(media).toEqual({ coarse: true, hover: false })
})

for (const id of ids) {
  test(`${id} fits a phone without sideways scrolling`, async ({ page }) => {
    await page.goto(`/#/${id}`)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

for (const id of pages("components")) {
  test(`${id} gives every control a ${MIN}px touch target`, async ({ page }) => {
    await page.goto(`/#/${id}`)
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    expect(await smallTargets(page)).toEqual([])
  })
}
