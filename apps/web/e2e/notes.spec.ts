import { expect, type Page, type Route, test } from "@playwright/test"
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
  const confirm = page.getByRole("alertdialog", { name: "Delete “Tracer bullet”?" })
  await expect(confirm).toBeVisible()
  await expectAccessible(page)
  await page.keyboard.press("Escape")
  await expect(confirm).toBeHidden()
  await expect(page.getByRole("heading", { level: 3, name: "Tracer bullet" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Delete Tracer bullet" })).toBeFocused()

  await page.getByRole("button", { name: "Delete Tracer bullet" }).click()
  await confirm.getByRole("button", { name: "Delete" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Tracer bullet" })).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Delete First note" })).toBeFocused()
  await expect(
    page.getByRole("status").filter({ hasText: "Note deleted: Tracer bullet" }),
  ).toBeAttached()

  await page.getByRole("button", { name: "Delete First note" }).click()
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click()
  await expect(page.getByText("No notes yet.")).toBeVisible()
  await expect(page.getByRole("heading", { level: 2, name: "Your notes" })).toBeFocused()
  expect(cspViolations).toEqual([])
})

const signUp = async (page: Page, name: string) => {
  await page.goto("/signup")
  await page.getByLabel("Name").fill(name)
  await page
    .getByLabel("Email")
    .fill(`${name.toLowerCase()}-${Date.now()}-${Math.random()}@example.com`)
  await page.getByLabel("Password").fill("a-very-long-password")
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(page).toHaveURL(/\/notes$/)
}

test("edit a note in place, with Escape to cancel", async ({ page }) => {
  await signUp(page, "Editor")
  await page.getByLabel("Title").fill("Draft")
  await page.getByLabel("Body").fill("first take")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Draft" })).toBeVisible()

  await page.getByRole("button", { name: "Edit Draft" }).click()
  const editor = page.getByRole("form", { name: "Edit note" })
  await expect(editor.getByLabel("Title")).toBeFocused()
  await expect(editor.getByLabel("Title")).toHaveValue("Draft")
  await expectAccessible(page)
  await page.keyboard.press("Escape")
  await expect(editor).toBeHidden()
  await expect(page.getByRole("button", { name: "Edit Draft" })).toBeFocused()

  await page.getByRole("button", { name: "Edit Draft" }).click()
  await editor.getByLabel("Title").fill("")
  await editor.getByRole("button", { name: "Save" }).click()
  await expect(editor.getByLabel("Title")).toBeFocused()
  await expect(editor.getByLabel("Title")).toHaveAttribute("aria-invalid", "true")

  await editor.getByLabel("Title").fill("Final")
  await editor.getByLabel("Body").fill("second take")
  await editor.getByRole("button", { name: "Save" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Final" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Edit Final" })).toBeFocused()
  await expect(page.getByRole("status").filter({ hasText: "Note saved: Final" })).toBeAttached()

  await page.reload()
  await expect(page.getByRole("heading", { level: 3, name: "Final" })).toBeVisible()
  await expect(page.getByText("second take")).toBeVisible()
})

test("signed-out visitors are sent to sign in with a reason", async ({ page }) => {
  await page.goto("/notes")
  await expect(page).toHaveURL(/\/login\?reason=required$/)
  await expect(page.getByText("Sign in to see your notes.")).toBeVisible()
})

test("an ended session sends the next change to sign in", async ({ page, context }) => {
  await signUp(page, "Expired")
  const other = await context.newPage()
  await other.goto("/notes")
  await other.getByRole("button", { name: "Sign out" }).click()
  await expect(other).toHaveURL(/\/login$/)

  await page.getByLabel("Title").fill("Too late")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page).toHaveURL(/\/login\?reason=ended$/)
  await expect(page.getByText("Your session ended. Sign in again to continue.")).toBeVisible()
})

test("signed in, home links to your notes and the auth pages step aside", async ({ page }) => {
  await signUp(page, "Returning")
  await page.goto("/")
  await expect(page.getByText("You're signed in as Returning.")).toBeVisible()
  await expect(page.getByRole("link", { name: "Create an account" })).toHaveCount(0)
  await page.getByRole("link", { name: "Go to your notes" }).click()
  await expect(page).toHaveURL(/\/notes$/)

  for (const path of ["/login", "/signup"]) {
    await page.goto(path)
    await expect(page).toHaveURL(/\/notes$/)
  }
})

test("a form sent before the page is ready keeps what was typed", async ({ page }) => {
  let release = () => {}
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(/\.(js|mjs|ts|tsx)(\?|$)/, async (route) => {
    await ready
    await route.continue()
  })
  await page.goto("/login", { waitUntil: "commit" })
  await page.getByLabel("Email").fill("early@example.com")
  await page.getByLabel("Password").fill("early-password-123")
  await page.getByLabel("Password").press("Enter")
  await expect(page.getByRole("button", { name: "Sign in" })).toBeDisabled()
  release()
  await expect(page.getByRole("button", { name: "Sign in" })).toBeEnabled()
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByLabel("Email")).toHaveValue("early@example.com")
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

test("typing the next note while one saves keeps the new text", async ({ page }) => {
  await signUp(page, "Quick")
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/api/notes", async (route) => {
    if (route.request().method() === "POST") await held
    await route.continue()
  })

  await page.getByLabel("Title").fill("Groceries")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Groceries" })).toBeVisible()
  await expect(page.getByLabel("Title")).toHaveValue("")
  await page.getByLabel("Title").fill("Tax return")
  release()

  await expect(page.getByRole("status").filter({ hasText: "Note added: Groceries" })).toBeAttached()
  await expect(page.getByLabel("Title")).toHaveValue("Tax return")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByRole("heading", { level: 3, name: "Tax return" })).toBeVisible()
  await expect(page.getByRole("heading", { level: 3, name: "Groceries" })).toBeVisible()
})

test("a note that fails to save comes back into the form", async ({ page }) => {
  await signUp(page, "Offline")
  await page.route("**/api/notes", (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  )
  await page.getByLabel("Title").fill("Unsent")
  await page.getByLabel("Body").fill("keep me")
  await page.getByRole("button", { name: "Add note" }).click()
  await expect(page.getByRole("alert")).toHaveText(
    "Couldn't save the note. Your text is still in the form.",
  )
  await expect(page.getByLabel("Title")).toHaveValue("Unsent")
  await expect(page.getByLabel("Body")).toHaveValue("keep me")
  await expect(page.getByRole("heading", { level: 3, name: "Unsent" })).toHaveCount(0)
})

const editWhileSaving = async (page: Page, finish: (route: Route) => Promise<void>) => {
  for (const title of ["Alpha", "Beta"]) {
    await page.getByLabel("Title").fill(title)
    await page.getByRole("button", { name: "Add note" }).click()
    await expect(page.getByRole("button", { name: `Edit ${title}` })).toBeVisible()
  }
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/api/notes/*", async (route) => {
    await held
    await finish(route)
  })

  await page.getByRole("button", { name: "Edit Alpha" }).click()
  const editor = page.getByRole("form", { name: "Edit note" })
  await editor.getByLabel("Title").fill("Alpha rewritten")
  const sent = page.waitForRequest("**/api/notes/*")
  await editor.getByRole("button", { name: "Save" }).click()
  await sent

  await page.getByRole("button", { name: "Edit Beta" }).click({ force: true })
  await expect(editor.getByLabel("Title")).toHaveValue("Alpha rewritten")
  await editor.getByLabel("Title").press("Escape")
  await expect(editor.getByLabel("Title")).toHaveValue("Alpha rewritten")
  await expect(editor).toHaveAttribute("aria-busy", "true")
  await expect(editor.getByLabel("Title")).not.toBeEditable()
  await expect(page.getByRole("button", { name: "Edit Beta" })).toBeDisabled()
  return { editor, release }
}

test("a note being saved keeps its editor until the save finishes", async ({ page }) => {
  await signUp(page, "Patient")
  const { editor, release } = await editWhileSaving(page, (route) => route.continue())
  release()

  await expect(editor).toBeHidden()
  await expect(page.getByRole("heading", { level: 3, name: "Alpha rewritten" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Edit Alpha rewritten" })).toBeFocused()

  await page.getByRole("button", { name: "Edit Beta" }).click()
  await expect(editor.getByLabel("Title")).toHaveValue("Beta")
  await expect(editor.getByLabel("Title")).toBeEditable()
})

test("an edit that fails to save stays in its editor", async ({ page }) => {
  await signUp(page, "Unlucky")
  const { editor, release } = await editWhileSaving(page, (route) => route.abort())
  release()

  await expect(page.getByRole("alert")).toHaveText(
    "Couldn't save your changes. Your text is still in the form.",
  )
  await expect(editor.getByLabel("Title")).toHaveValue("Alpha rewritten")
  await expect(editor.getByLabel("Title")).toBeEditable()
  await expect(editor.getByRole("button", { name: "Save" })).toBeEnabled()
})
