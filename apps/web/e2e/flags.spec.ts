import { expect, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

test("a flagged feature is server-rendered and records usage", async ({ page }) => {
  await page.goto("/signup")
  await page.getByLabel("Name").fill("Flag User")
  await page.getByLabel("Email").fill(`flags-${Date.now()}@example.com`)
  await page.getByLabel("Password").fill("a-very-long-password")
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(page).toHaveURL(/\/notes$/)

  const html = await (await page.request.get("/notes")).text()
  expect(html).toContain("Search notes")

  for (const title of ["Groceries", "Tax return"]) {
    await page.getByLabel("Title").fill(title)
    await page.getByRole("button", { name: "Add note" }).click()
    await expect(page.getByText(title, { exact: true })).toBeVisible()
  }

  const usage = page.waitForRequest(
    (req) =>
      req.url().endsWith("/api/features/events") &&
      req.postDataJSON()?.feature === "notes.search" &&
      req.postDataJSON()?.action === "used",
  )
  await page.getByRole("searchbox", { name: "Search notes" }).fill("tax")
  await usage
  await expect(page.getByText("Tax return", { exact: true })).toBeVisible()
  await expect(page.getByText("Groceries", { exact: true })).toBeHidden()
  await expect(page.getByRole("status").filter({ hasText: /^1 note$/ })).toBeAttached()
  await expectAccessible(page)
})

test("flags are served to anonymous visitors", async ({ request }) => {
  const response = await request.get("/api/features/flags")
  expect(response.status()).toBe(200)
  expect(await response.json()).toMatchObject({ notesSearch: true, notesLayout: "list" })
})
