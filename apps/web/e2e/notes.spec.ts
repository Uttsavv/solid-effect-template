import { expect, test } from "@playwright/test"
import { expectAccessible } from "./a11y.ts"

test("sign up, add notes, delete one, keep focus and announce changes", async ({ page }) => {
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
  await expect(page.getByText("No notes yet.")).toBeVisible()

  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByLabel("Title")).toBeFocused()
  await expectAccessible(page)

  for (const title of ["First note", "Tracer bullet"]) {
    await page.getByLabel("Title").fill(title)
    await page.getByLabel("Body").fill("Every layer, end to end")
    await page.getByRole("button", { name: "Add note" }).click()
    await expect(page.getByRole("heading", { level: 3, name: title })).toBeVisible()
    await expect(
      page.getByRole("status").filter({ hasText: `Note added: ${title}` }),
    ).toBeAttached()
  }
  await expectAccessible(page)

  await page.reload()
  await expect(page.getByRole("heading", { level: 3, name: "Tracer bullet" })).toBeVisible()

  await page.getByRole("button", { name: "Delete Tracer bullet" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Tracer bullet" })).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Delete First note" })).toBeFocused()
  await expect(
    page.getByRole("status").filter({ hasText: "Note deleted: Tracer bullet" }),
  ).toBeAttached()

  await page.getByRole("button", { name: "Delete First note" }).click()
  await expect(page.getByText("No notes yet.")).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Your notes" })).toBeFocused()
  expect(cspViolations).toEqual([])
})

test("signed-out visitors are sent to sign in", async ({ page }) => {
  await page.goto("/notes")
  await expect(page).toHaveURL(/\/login$/)
})

test("pages carry a nonce-based CSP with violation reporting", async ({ request }) => {
  const res = await request.get("/")
  const csp = res.headers()["content-security-policy"]
  expect(csp).toContain("'strict-dynamic'")
  expect(csp).toContain("report-uri /api/csp-report")
})

test("the API accepts CSP violation reports", async ({ request }) => {
  const res = await request.post("/api/csp-report", {
    headers: { "content-type": "application/csp-report" },
    data: JSON.stringify({
      "csp-report": { "document-uri": "http://localhost/", "blocked-uri": "inline" },
    }),
  })
  expect(res.status()).toBe(204)
})
