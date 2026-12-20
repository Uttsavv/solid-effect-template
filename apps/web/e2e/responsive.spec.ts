import { devices, expect, test } from "@playwright/test"

const { defaultBrowserType: _, ...phone } = devices["iPhone SE"]
test.use({ ...phone })

const MIN = 44

const smallTargets = (min: number) => {
  const reach = min / 2 - 1
  const found: string[] = []
  const selector = "button, a[href], input:not([type=hidden]), select, textarea, [role=radio]"
  for (const el of document.querySelectorAll<HTMLElement>(selector)) {
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    const rect = el.getBoundingClientRect()
    if (rect.width < 2 || rect.height < 2 || rect.bottom <= 0) continue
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
    if (misses.length > 0)
      found.push(
        `${el.tagName.toLowerCase()} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(box.width)}x${Math.round(box.height)}`,
      )
  }
  return found
}

for (const path of ["/", "/login", "/signup", "/does-not-exist"]) {
  test(`${path} fits a 320px phone with ${MIN}px touch targets`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    await expect(page.locator("main")).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
    expect(await page.evaluate(smallTargets, MIN)).toEqual([])
  })
}

test("the viewport extends under the notch so safe-area padding applies", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    "content",
    /viewport-fit=cover/,
  )
  const padding = await page
    .locator("main")
    .evaluate((el) => getComputedStyle(el).paddingInlineStart)
  expect(padding).toBe("16px")
})
