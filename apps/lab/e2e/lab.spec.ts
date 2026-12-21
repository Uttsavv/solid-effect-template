import { readdirSync } from "node:fs"
import AxeBuilder from "@axe-core/playwright"
import { expect, type Page, test } from "@playwright/test"

const ids = ["theme", "foundations", "components", "patterns"].flatMap((dir) =>
  readdirSync(new URL(`../src/${dir}`, import.meta.url))
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => file.replace(/\.tsx$/, "")),
)

const expectAccessible = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(
    violations.map(
      (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`,
    ),
  ).toEqual([])
}

for (const id of ids) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${id} renders and passes axe in ${scheme}`, async ({ page }) => {
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(`/#/${id}`)
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      await expect(page.locator("[data-story-error]")).toHaveCount(0)
      await expectAccessible(page)
      expect(errors).toEqual([])
    })
  }
}

test("the theme builder restyles the lab live and persists", async ({ page }) => {
  await page.goto("/#/theme-builder")
  const save = page.getByRole("main").getByRole("button", { name: "Save changes" })
  const before = await save.evaluate((el) => getComputedStyle(el).backgroundColor)

  await page.getByRole("button", { name: "Ocean" }).click()
  await expect(page.locator("html")).toHaveAttribute("style", /--brand-\d+/)
  await expect
    .poll(() => save.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe(before)

  await page.goto("/#/button")
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("style", /--brand-850:[^;]* 250/)

  await page.goto("/#/theme-builder")
  await page.getByRole("button", { name: "Reset" }).click()
  await expect.poll(() => save.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(before)
})

test("the shadow strength knob deepens every shadow", async ({ page }) => {
  await page.goto("/#/theme-builder")
  const dialog = page.getByRole("main").getByText("Dialog", { exact: true })
  const before = await dialog.evaluate((el) => getComputedStyle(el).boxShadow)

  await page.getByRole("slider", { name: "Shadow strength" }).focus()
  await page.keyboard.press("ArrowRight")
  await expect(page.locator("html")).toHaveAttribute("style", /--shadow-strength: 1\.25/)
  await expect.poll(() => dialog.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe(before)
})

test("a utility class on a component beats its vega styles", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" })
  await page.goto("/#/theme-builder")
  const search = page.getByRole("main").getByRole("searchbox", { name: "Search notes" })
  await expect(search).toHaveCSS("height", "32px")
  const button = page.getByRole("main").getByRole("button", { name: "New note" })
  await expect(button).toHaveCSS("transition-property", /scale/)
})

test("the showcase previews each theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/#/theme-builder")
  for (const theme of ["Dark", "Darker"] as const) {
    await page
      .getByRole("radiogroup", { name: "Preview theme" })
      .getByRole("radio", { name: theme, exact: true })
      .click()
    await expectAccessible(page)
  }
})

test("the filter narrows the story list", async ({ page }) => {
  await page.goto("/")
  const filter = page.getByRole("searchbox", { name: "Filter pages" })
  expect((await filter.boundingBox())?.height).toBeGreaterThanOrEqual(30)
  await filter.fill("dialog")
  const links = page.getByRole("navigation", { name: "Pages" }).getByRole("link")
  await expect(links).toHaveText(["Alert dialog", "Dialog"])
})

const OPENERS = [
  { id: "dialog", trigger: "Open dialog", opened: "dialog" },
  { id: "alert-dialog", trigger: "Delete project", opened: "alertdialog" },
  { id: "menu", trigger: "Actions", opened: "menu" },
  { id: "select", trigger: "Role", opened: "listbox" },
] as const

for (const { id, trigger, opened } of OPENERS) {
  for (const scheme of ["light", "dark"] as const) {
    test(`open ${id} passes axe in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(`/#/${id}`)
      await page
        .getByRole("main")
        .getByRole(id === "select" ? "combobox" : "button", { name: trigger })
        .click()
      await expect(page.getByRole(opened)).toBeVisible()
      await expectAccessible(page)
    })
  }
}

for (const scheme of ["light", "dark"] as const) {
  test(`annotate mode records notes and passes axe in ${scheme}`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto("/#/button")
    await page.getByRole("button", { name: "Annotate" }).click()

    await page.getByRole("main").getByRole("button", { name: "Secondary", exact: true }).click()
    await expect(page.getByRole("button", { name: "Secondary", exact: true })).toBeVisible()
    await page.getByRole("textbox", { name: "Note" }).fill("Make this the first button")
    await expect(page.getByRole("dialog", { name: "Add a note" })).toBeVisible()
    await expectAccessible(page)
    await page.getByRole("button", { name: "Add note" }).click()

    const notes = page.getByRole("complementary", { name: /Notes/ })
    await expect(notes.getByText("Make this the first button")).toBeVisible()
    await expect(
      page.getByRole("button", { name: "Note 1: Make this the first button" }),
    ).toBeVisible()
    await expectAccessible(page)

    await notes.getByRole("button", { name: "Copy for agent" }).click()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toContain("apps/lab/src/components/button.tsx")
    expect(copied).toContain('button "Secondary"')
    expect(copied).toContain("Make this the first button")

    await page.reload()
    await page.getByRole("button", { name: "Annotate" }).click()
    await expect(notes.getByText("Make this the first button")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(notes).toHaveCount(0)
  })
}

test("canvas width and background persist", async ({ page }) => {
  await page.goto("/#/button")
  await page.getByRole("radio", { name: "Phone" }).click()
  await page.getByRole("radio", { name: "Grid" }).click()
  await page.reload()
  await expect(page.getByRole("radio", { name: "Phone" })).toHaveAttribute("aria-checked", "true")
  await expect(page.getByRole("main")).toHaveAttribute("data-ground", "grid")
})

test("on a phone the page list folds away and nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/#/button")
  const nav = page.getByRole("navigation", { name: "Pages" })
  await expect(nav).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByRole("button", { name: "Pages" }).click()
  await page.getByRole("searchbox", { name: "Filter pages" }).fill("nothing like this")
  await expect(nav.getByText("No pages match")).toBeVisible()
  await nav.getByRole("button", { name: "Clear filter" }).click()
  await nav.getByRole("link", { name: "Dialog", exact: true }).click()
  await expect(page.getByRole("heading", { level: 1, name: "Dialog" })).toBeVisible()
  await expect(nav).toBeHidden()
  await expectAccessible(page)
})
