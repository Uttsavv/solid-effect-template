import { expect, type Page, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

const nav = (page: Page) => page.getByRole("navigation", { name: "Main" })

const signUp = async (page: Page) => {
  await page.goto("/signup")
  await page.getByLabel("Name").fill("Nav User")
  await page.getByLabel("Email").fill(`nav-${Date.now()}-${Math.random()}@example.com`)
  await page.getByLabel("Password").fill("a-very-long-password")
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(page).toHaveURL(/\/notes$/)
}

for (const path of ["/login", "/signup", "/does-not-exist"]) {
  test(`Home in the nav goes home from ${path}`, async ({ page }) => {
    await page.goto(path)
    await nav(page).getByRole("link", { name: "Home" }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole("heading", { level: 1, name: "Solid 2 + Effect" })).toBeVisible()
    await expect(nav(page).getByRole("link", { name: "Home" })).toHaveAttribute(
      "aria-current",
      "page",
    )
  })
}

test("Notes in the nav leaves a server-rendered home page", async ({ page }) => {
  await page.goto("/")
  await nav(page).getByRole("link", { name: "Notes" }).click()
  await expect(page).toHaveURL(/\/login\?reason=required$/)
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible()
})

test("signed in, the nav moves between Notes and Home both ways", async ({ page }) => {
  await signUp(page)
  await page.reload()
  await expect(page.getByRole("heading", { name: "Nav User's notes" })).toBeVisible()

  await nav(page).getByRole("link", { name: "Home" }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole("heading", { level: 1, name: "Solid 2 + Effect" })).toBeVisible()

  await nav(page).getByRole("link", { name: "Notes" }).click()
  await expect(page).toHaveURL(/\/notes$/)
  await expect(page.getByRole("heading", { name: "Nav User's notes" })).toBeVisible()
})

test("the active nav link is marked by more than colour", async ({ page }) => {
  await page.goto("/")
  const home = nav(page).getByRole("link", { name: "Home" })
  const notes = nav(page).getByRole("link", { name: "Notes" })
  await expect(home).toHaveAttribute("aria-current", "page")
  await expect(notes).not.toHaveAttribute("aria-current", "page")
  const weight = (el: HTMLElement) => getComputedStyle(el).fontWeight
  const fill = (el: HTMLElement) => getComputedStyle(el).backgroundColor
  expect(await home.evaluate(weight)).not.toBe(await notes.evaluate(weight))
  expect(await home.evaluate(fill)).not.toBe(await notes.evaluate(fill))
  await expect(home).toHaveCSS("text-decoration-line", "none")
  await expect(notes).toHaveCSS("text-decoration-line", "none")
  await expectAccessible(page)
})

test("nav links keep a visible focus ring", async ({ page }) => {
  await page.goto("/")
  const home = nav(page).getByRole("link", { name: "Home" })
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await expect(home).toBeFocused()
  await expect(home).not.toHaveCSS("outline-style", "none")
})
