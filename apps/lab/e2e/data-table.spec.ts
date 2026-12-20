import { expect, type Page, test } from "@playwright/test"

const invoices = (page: Page) => page.getByRole("table", { name: "Invoices", exact: true })

const firstColumn = (page: Page) =>
  invoices(page).locator("tbody tr").locator("td:nth-child(2)").allTextContents()

test("headers sort, cycle and report aria-sort", async ({ page }) => {
  await page.goto("/#/data-table")
  const table = invoices(page)
  const issued = table.getByRole("columnheader", { name: "Issued" })
  await expect(issued).toHaveAttribute("aria-sort", "descending")

  const invoice = table.getByRole("columnheader", { name: "Invoice" })
  await invoice.getByRole("button").click()
  await expect(invoice).toHaveAttribute("aria-sort", "ascending")
  await expect(issued).not.toHaveAttribute("aria-sort", /.+/)
  expect((await firstColumn(page)).slice(0, 2)).toEqual(["INV-1001", "INV-1002"])

  await invoice.getByRole("button").click()
  await expect(invoice).toHaveAttribute("aria-sort", "descending")
  expect((await firstColumn(page))[0]).toBe("INV-1042")

  await invoice.getByRole("button").click()
  await expect(invoice).not.toHaveAttribute("aria-sort", /.+/)
})

test("numbers are right aligned in tabular figures", async ({ page }) => {
  await page.goto("/#/data-table")
  const cell = invoices(page).locator("tbody tr").first().locator("td[data-numeric]").last()
  await expect(cell).toHaveCSS("text-align", "end")
  await expect(cell).toHaveCSS("font-variant-numeric", "tabular-nums")
})

test("search filters rows, resets the page and offers a way out", async ({ page }) => {
  await page.goto("/#/data-table")
  const main = page.getByRole("main")
  await main
    .getByRole("navigation", { name: "Pagination" })
    .getByRole("button", { name: "2", exact: true })
    .click()
  await expect(main.getByText("11–20 of 42")).toBeVisible()

  const search = main.getByRole("searchbox", { name: "Search" }).first()
  await search.fill("initech")
  await expect(main.getByText("1–3 of 3")).toBeVisible()

  await search.fill("no such customer")
  await expect(main.getByText("No rows match your search.")).toBeVisible()
  await main.getByRole("button", { name: "Clear search" }).click()
  await expect(main.getByText("1–10 of 42")).toBeVisible()
})

test("selection shows bulk actions and a mixed select-all", async ({ page }) => {
  await page.goto("/#/data-table")
  const table = invoices(page)
  await table.getByRole("checkbox", { name: "Select INV-1008" }).click()
  const selectPage = table.getByRole("checkbox", { name: "Select all rows on this page" })
  await expect(selectPage).toHaveAttribute("aria-checked", "mixed")
  await expect(page.getByText("1 selected")).toBeVisible()
  await expect(page.getByRole("button", { name: "Mark 1 as paid" })).toBeVisible()

  await selectPage.click()
  await expect(page.getByText("10 selected")).toBeVisible()
  await page.getByRole("button", { name: "Clear selection" }).click()
  await expect(selectPage).toHaveAttribute("aria-checked", "false")
})

test("loading shows skeleton rows and marks the table busy", async ({ page }) => {
  await page.goto("/#/data-table")
  const table = page.getByRole("table", { name: "Invoices loading" })
  await expect(table).toHaveAttribute("aria-busy", "true")
  await expect(table.locator("[data-slot=data-table-skeleton]")).toHaveCount(5)
  await page.getByRole("button", { name: "Finish loading" }).click()
  await expect(table).not.toHaveAttribute("aria-busy", /.+/)
  await expect(table.locator("tbody tr")).toHaveCount(5)
})

test("the error state is announced with a retry", async ({ page }) => {
  await page.goto("/#/data-table")
  const table = page.getByRole("table", { name: "Invoices failed to load" })
  await expect(table.getByRole("alert")).toContainText("couldn't be loaded")
  await expect(table.getByRole("button", { name: "Try again" })).toBeVisible()
})
