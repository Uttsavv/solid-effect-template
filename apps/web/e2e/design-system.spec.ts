import { expect, test } from "@playwright/test"

const background = (el: Element) => getComputedStyle(el).backgroundColor

test("ui-sdk components take the brand tokens", async ({ page }) => {
  await page.goto("/login")
  const submit = page.getByRole("button", { name: "Sign in" })
  const primary = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--ui-primary").trim(),
  )
  expect(primary).not.toBe("")
  await expect(submit).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
  await expect(submit).not.toHaveCSS("border-radius", "0px")
})

test("the theme toggle switches the page and components to dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/login")
  const html = page.locator("html")
  const submit = page.getByRole("button", { name: "Sign in" })
  const lightPage = await html.evaluate(background)
  const lightButton = await submit.evaluate(background)

  await page.getByRole("radio", { name: "Dark", exact: true }).click()

  await expect(html).toHaveAttribute("data-theme", "dark")
  await expect.poll(() => html.evaluate(background)).not.toBe(lightPage)
  await expect.poll(() => submit.evaluate(background)).not.toBe(lightButton)

  await page.reload()
  await expect(html).toHaveAttribute("data-theme", "dark")
})

test("the Darker theme turns the page near black and survives a reload", async ({ page }) => {
  await page.goto("/")
  const html = page.locator("html")
  await page.getByRole("radio", { name: "Dark", exact: true }).click()
  const dark = await html.evaluate(background)

  await page.getByRole("radio", { name: "Darker" }).click()

  await expect(html).toHaveAttribute("data-theme", "darker")
  await expect.poll(() => html.evaluate(background)).not.toBe(dark)
  await expect.poll(() => html.evaluate(background)).toBe("oklch(0 0 0)")
  await page.reload()
  await expect(html).toHaveAttribute("data-theme", "darker")
})

test("ghost note actions stay unfilled in every theme", async ({ page }) => {
  await page.goto("/signup")
  await page.getByLabel("Name").fill("Theme User")
  await page.getByLabel("Email").fill(`theme-${Date.now()}@example.com`)
  await page.getByLabel("Password").fill("a-very-long-password")
  await page.getByRole("button", { name: "Create account" }).click()
  await expect(page).toHaveURL(/\/notes$/)
  await page.getByLabel("Title").fill("Ghost check")
  await page.getByRole("button", { name: "Add note" }).click()

  const edit = page.getByRole("button", { name: "Edit Ghost check" })
  const actions = [edit, page.getByRole("button", { name: "Delete Ghost check" })]
  await expect(edit).toBeVisible()
  await page.mouse.move(0, 0)
  for (const theme of ["Light", "Dark", "Darker"]) {
    await page.getByRole("radio", { name: theme, exact: true }).click()
    await page.mouse.move(0, 0)
    for (const action of actions) {
      await expect(action).toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
    }
  }
})
