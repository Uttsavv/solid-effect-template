# Customising the design system

Everything visual comes from one file, `packages/ui/src/tokens.css`. It uses
shadcn/ui's token names, and Tailwind utilities, solid-ui components and ui-sdk
components all read it, so a change there reaches every
button, input, card and page at once, in light and dark.

## 1. Rebrand in five variables

```css
:root {
  --brand-hue: 155; /* 0–360 on the OKLCH wheel: 262 violet-blue, 155 green, 25 red, 70 amber */
  --brand-chroma: 0.14; /* colourfulness, 0 (the default, shadcn neutral) to about 0.2 */
  --neutral-hue: 155; /* tint of greys and surfaces; match the brand for a warm or cool feel */
  --neutral-chroma: 0.015; /* keep tiny: 0 is pure grey */
  --radius: 1rem; /* 0 square, 0.625rem default, 1rem pill-like */
  --density: 1; /* spacing scale for ui-sdk controls: 0.875 compact, 1.125 roomy */
}
```

Every colour is written in OKLCH with `light-dark()`, so changing the hue keeps
lightness, and therefore contrast, the same across brands and in both themes.

Try values live first: `pnpm lab`, then open **Rebrand**. It applies the knobs
to every component and copies the block to paste here. The **Colours** page
shows each token in both themes with the contrast of every pair the components
draw.

## 2. Fonts

Set `--font-sans-stack` and `--font-mono-stack`. Self-host the font files under
`apps/web/public/fonts` with `@font-face` in `styles.css`; the CSP allows
`font-src 'self'` only, so third-party font CDNs are blocked on purpose.

## 3. Individual colours

Override any token (`--background`, `--foreground`, `--card`, `--popover`,
`--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`,
`--success`, `--border`, `--input`, `--ring`, and their `-foreground` pairs).
Give both values: `light-dark(<light>, <dark>)`. Keep text on `--primary` at
4.5:1 or more, including the hover tint (solid-ui buttons drop to 80% on
hover). The e2e suite runs
axe on every page in both themes and fails on a contrast miss; `pnpm test:lab`
does the same for every component.

## 4. Using tokens in markup

Tailwind classes map to the tokens with shadcn's names: `bg-background`,
`bg-card`, `bg-muted`, `bg-primary`, `text-foreground`,
`text-muted-foreground`, `text-primary-foreground`, `border-border`,
`ring-ring`, `text-destructive`, `rounded-sm|md|lg|xl`, `font-sans|mono`. Add a
new token by defining `--x` in `tokens.css` and `--color-x: var(--x)` under
`@theme inline` in `styles.css`.

## 5. Components

Start with the solid-ui components in `@app/ui`: `Button` (`variant`:
default, outline, secondary, ghost, destructive, link; `size`: xs, sm,
default, lg, icon), `buttonVariants` for links that look like buttons, `Card`
with its parts, `Input` and `TextField`. They are copied from
[solid-ui](https://www.solid-ui.com) (style nova) and styled by
`packages/ui/src/solid-ui.css`, scoped under `.style-nova` on `<body>`. Port
more the same way: copy the component and its nova rules, drop comments and
point imports at `../lib/cn.ts`. See ADR 0018.

ui-sdk components from `@ui-sdk/solid/<name>` still work for anything not
ported yet; `web.css` styles them from the same tokens. To restyle one part
everywhere, target its `data-slot` in `styles.css` inside `@layer components`.
For a one-off, add Tailwind classes on the element. Don't use `!important`.

Links have no underline by default. Underline inline links on hover with
`underline-offset-4 hover:underline`. Nav links mark the current page with the
router's `aria-current="page"`, a filled background and a heavier weight.

## 6. Themes

Auto follows the OS. The toggle offers Light, Dark and Darker (near-black for
OLED screens), writes `data-theme` on `<html>` and remembers it; a nonce'd boot
script applies it before paint. Each theme is a `:root[data-theme="x"]` block
in `tokens.css`. To add one, add a block and an entry in `themes` in
`ThemeToggle.tsx`; the `dark:` variant covers `dark` and `darker`. For a
light-only product set `color-scheme: light` on `:root`.

## 7. How the cascade is wired

`styles.css` imports, in order: ui-sdk's `layer.css` (behaviour CSS in the
lowest `ui-sdk` layer), `tokens.css` (unlayered, so token values always win),
Tailwind, ui-sdk's `web.css` inside `layer(components)` so Tailwind's
reset sits below it and utilities above it, then `solid-ui.css` unlayered so
solid-ui's rules win over ui-sdk's defaults. Don't move `tokens.css` into a
layer: ui-sdk's own defaults (black primary, square corners) would then
override the brand. `e2e/design-system.spec.ts` guards this.

## 8. Tables

`Table` and its parts (`TableHeader`, `TableBody`, `TableFooter`, `TableRow`,
`TableHead`, `TableCell`, `TableCaption`) are the markup. `DataTable` is the
tool: pass `columns`, `rows` and `rowId` and it handles the rest. Both follow
the [Uxcel tables standard](https://uxcel.com/ai-skills/ux-tables); ADR 0020
records the decisions. The lab's **Table** and **Data table** stories show
every state.

```tsx
const invoiceTable = (
  <DataTable
    caption="Invoices"
    columns={[
      { id: "id", header: "Invoice", value: (row) => row.id },
      { id: "customer", header: "Customer", value: (row) => row.customer, truncate: true },
      { id: "issued", header: "Issued", kind: "date", value: (row) => row.issued, hideBelow: "md" },
      {
        id: "amount",
        header: "Amount",
        kind: "number",
        value: (row) => row.amount,
        format: { style: "currency", currency: "USD" },
      },
    ]}
    rows={invoices}
    rowId={(row) => row.id}
    selectable
    bulkActions={(rows, clear) => (
      <Button size="sm" onClick={clear}>
        Archive {rows.length}
      </Button>
    )}
    rowActions={(row) => (
      <Button variant="ghost" size="xs" aria-label={`Open ${row.id}`}>
        Open
      </Button>
    )}
  />
)
```

### Table or list first

Use a table when people compare several attributes across rows. When each row
is one thing read top to bottom (messages, search results, settings), use a
list: it is easier to scan on a phone and with a screen reader. A dozen rows
need a plain `Table`; reach for `DataTable` once people sort, search or act on
rows.

### Rules the components apply for you

- **Alignment.** Text is aligned to the start, numbers to the end in tabular
  figures. Set `kind: "number"` or `kind: "date"` on a column, or `numeric` on
  a `TableCell`. Never centre data.
- **One format per column.** A column's `kind` and `format` pick one
  `Intl` formatter for the whole column, using the table's `locale`. Don't
  format values by hand in `cell`.
- **Hierarchy without noise.** Headers have the muted fill and medium weight.
  Rows have one divider, a hover fill and a selected fill. No vertical lines
  or full grids. Turn on `striped` only for wide tables where the eye drifts
  across long rows.
- **No empty header cells.** The actions column gets a visually hidden
  "Actions" header and the selection column a named select-all checkbox.
- **Sorting** is on every column unless `sortable: false`. A click cycles
  ascending, descending, unsorted; the header shows the direction and carries
  `aria-sort`. Empty values sort last.
- **Selection.** Checkboxes are always visible. Selecting rows swaps the search
  for a count, your `bulkActions` and Clear selection. The header checkbox
  selects the current page and shows a mixed state for part of it.
- **Row actions** appear on hover or focus, and always on touch screens. Keep
  them to one or two; put more behind a menu.
- **Overflow.** `truncate` cuts long text with an ellipsis and shows the full
  value on hover. `hideBelow: "sm" | "md" | "lg"` drops a column when the
  table is narrower than about 36, 48 or 64rem; otherwise the table scrolls
  sideways inside its border.
- **Toolbar.** Search sits above the table, with your `toolbar` content (export,
  filters) at the end. Leave search on for any table you page; turn it off with
  `searchable={false}` for short ones.
- **Pagination** over infinite scroll, so people can find a row again. The
  footer shows the range ("11–20 of 42"), a rows-per-page choice
  (`pageSizes`, `defaultPageSize`) and page buttons, which collapse to Previous
  and Next on narrow screens. Search and sort return to page 1.
- **States.** `loading` with no rows shows skeleton rows that fill in top to
  bottom (never a full-screen spinner) and sets `aria-busy`. No rows shows
  `empty`; write what will appear there and how. A search with no match says so
  and offers Clear search. `error` replaces the body with an alert and, with
  `onRetry`, a Try again button.

### Density

| `density`   | Row height | Use for                                               |
| ----------- | ---------- | ----------------------------------------------------- |
| `condensed` | 40px       | Ops and finance tools where seeing everything matters |
| `regular`   | 48px       | The default                                           |
| `relaxed`   | 56px       | Consumer screens and occasional use                   |

On touch screens, condensed rows and headers grow to 44px so they stay easy to
hit.

### Accessibility

Always pass a `caption`: it names the table for screen readers, and
`captionVisible` shows it. Keep one header row; split a table rather than
merge cells or stack headers. In a plain `Table`, use `TableHead scope="row"`
for the first cell of a row when it names the row. `stickyHeader` with a
`containerClass="max-h-[28rem]"` keeps headers in view on long pages.

Labels default to English. Pass `labels` with your translations, for example
`labels={{ search: t("table.search"), range: (from, to, total) => … }}`.
