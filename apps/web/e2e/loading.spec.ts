import { expect, type Page, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

const signUp = async (page: Page) => {
  await page.goto("/signup")
  await page.getByLabel("Name").fill("Loading User")
  await page.getByLabel("Email").fill(`loading-${Date.now()}@example.com`)
  await page.getByLabel("Password").fill("a-very-long-password")
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(page).toHaveURL(/\/notes$/)
  await page.getByLabel("Title").fill("Placeholder check")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Placeholder check" })).toBeVisible()
}

const holdNotes = async (page: Page) => {
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(
    (url) => url.pathname === "/api/notes",
    async (route) => {
      if (route.request().method() !== "GET") return route.continue()
      await held
      return route.continue()
    },
  )
  return release
}

const openNotesFromHome = async (page: Page) => {
  await page.goto("/")
  await page.getByRole("navigation").getByRole("link", { name: "Notes" }).click()
}

test("the notes list shows skeleton rows while it loads, then the notes", async ({ page }) => {
  await signUp(page)
  const release = await holdNotes(page)
  await openNotesFromHome(page)

  const placeholder = page.getByRole("status").filter({ hasText: "Loading…" })
  await expect(placeholder).toBeVisible()
  await expect(placeholder.locator("[data-slot=skeleton]")).toHaveCount(9)
  await expectAccessible(page)

  release()
  await expect(page.getByRole("heading", { level: 3, name: "Placeholder check" })).toBeVisible()
  await expect(page.locator("[data-slot=skeleton]")).toHaveCount(0)
})

test("skeletons stop sweeping when the user prefers reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await signUp(page)
  const release = await holdNotes(page)
  await openNotesFromHome(page)

  const skeleton = page.locator("[data-slot=skeleton]").first()
  await expect(skeleton).toBeVisible()
  expect(await skeleton.evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe(
    "none",
  )
  release()
})
