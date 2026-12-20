import { expect, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

for (const path of ["/", "/login", "/signup", "/does-not-exist"]) {
  test(`${path} has no axe violations in light and dark`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator("main")).toBeVisible()
    await expectAccessible(page)
  })
}

for (const path of ["/login", "/signup"]) {
  test(`${path} stays accessible with validation errors showing`, async ({ page }) => {
    await page.goto(path)
    await page
      .getByRole("button", { name: path === "/login" ? "Sign in" : "Create account" })
      .click()
    await expect(page.locator("[aria-invalid=true]").first()).toBeFocused()
    await expectAccessible(page)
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

test("sign-in failure is announced and takes focus", async ({ page }) => {
  await page.goto("/login")
  await page.getByLabel("Email").focus()
  await page.keyboard.type("nobody@example.com")
  await page.keyboard.press("Tab")
  await page.keyboard.type("wrong-password-123")
  await page.keyboard.press("Enter")
  const alert = page.getByRole("alert")
  await expect(alert).toBeVisible()
  await expect(alert).toBeFocused()
  await expectAccessible(page)
})

test("sign-up explains the password rule before submitting", async ({ page }) => {
  await page.goto("/signup")
  await expect(page.getByLabel("Password")).toHaveAccessibleDescription(/At least 12 characters/)
})

test("a page POST without JavaScript is redirected, not handled", async ({ request }) => {
  const res = await request.post("/login", {
    form: { email: "a@example.com", password: "secret-password" },
    maxRedirects: 0,
  })
  expect(res.status()).toBe(303)
  expect(res.headers().location).toBe("/login")
})
