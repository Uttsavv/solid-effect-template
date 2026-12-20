import { expect, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

test("sign up, add a note, delete it", async ({ page }) => {
  const cspViolations: string[] = []
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) cspViolations.push(message.text())
  })
  const email = `e2e-${Date.now()}@example.com`

  await page.goto("/signup")
  await page.getByLabel("Name").fill("E2E User")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password").fill("a-very-long-password")
  await page.getByRole("button", { name: "Create account" }).click()

  await expect(page).toHaveURL(/\/notes$/)
  await expect(page.getByRole("heading", { name: "E2E User's notes" })).toBeVisible()

  await page.getByLabel("Title").fill("Tracer bullet")
  await page.getByLabel("Body").fill("Every layer, end to end")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByText("Tracer bullet")).toBeVisible()
  await expectAccessible(page)

  await page.reload()
  await expect(page.getByText("Tracer bullet")).toBeVisible()

  await page.getByRole("button", { name: "Delete Tracer bullet" }).click()
  await expect(page.getByText("No notes yet.")).toBeVisible()
  expect(cspViolations).toEqual([])
})

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/notes")
  await expect(page).toHaveURL(/\/login$/)
})

test("pages carry a nonce-based CSP", async ({ request }) => {
  const res = await request.get("/")
  expect(res.headers()["content-security-policy"]).toContain("'strict-dynamic'")
})
