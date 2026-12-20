import { expect, test } from "@playwright/test"

test("every contrast pair passes in Light, Dark and Darker", async ({ page }) => {
  await page.goto("/#/colors")
  const contrast = page.getByRole("table", { name: "Contrast" })
  await expect(contrast.getByRole("columnheader")).toHaveText([
    "Pair",
    "Needs",
    "Light",
    "Dark",
    "Darker",
  ])
  const cells = contrast.locator("td[data-pass]")
  const rows = await contrast.locator("tbody tr").count()
  await expect(cells).toHaveCount(rows * 3)
  const failing = await contrast
    .locator("tbody tr")
    .filter({ has: page.locator("td[data-pass=false]") })
    .allInnerTexts()
  expect(failing).toEqual([])
})

test("every primitive ramp step has a role", async ({ page }) => {
  await page.goto("/#/colors")
  const steps = page.getByRole("table", { name: "Primitive ramp steps" }).locator("tbody tr")
  expect(await steps.count()).toBeGreaterThan(0)
  await expect(page.locator("td[data-roles='0']")).toHaveCount(0)
})

test("Tailwind's default palette is switched off", async ({ page }) => {
  await page.goto("/#/colors")
  const defaults = await page.evaluate(() =>
    ["--color-red-500", "--color-black", "--color-white", "--color-gray-200"].map((name) =>
      getComputedStyle(document.documentElement).getPropertyValue(name),
    ),
  )
  expect(defaults).toEqual(["", "", "", ""])
})
