import { expect, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

for (const path of ["/", "/login", "/signup", "/does-not-exist"]) {
  test(`${path} has no axe violations in light and dark`, async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme })
      await page.goto(path)
      await expect(page.locator("main")).toBeVisible()
      await expectAccessible(page)
    }
  })
}

test("skip link moves focus to main content", async ({ page }) => {
  await page.goto("/")
  await page.keyboard.press("Tab")
  const skip = page.getByRole("link", { name: "Skip to content" })
  await expect(skip).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("main")).toBeFocused()
})

test("sign-in form is usable with the keyboard alone", async ({ page }) => {
  await page.goto("/login")
  await page.getByLabel("Email").focus()
  await page.keyboard.type("nobody@example.com")
  await page.keyboard.press("Tab")
  await page.keyboard.type("wrong-password-123")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("alert")).toBeVisible()
})
