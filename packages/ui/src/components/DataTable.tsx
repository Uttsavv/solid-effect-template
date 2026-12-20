import type { JSX } from "@solidjs/web"
import { Checkbox, CheckboxIndicator } from "@ui-sdk/solid/checkbox"
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/solid/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/solid/select"
import { createMemo, createSignal, For, Match, Repeat, Show, Switch } from "solid-js"

import { cn } from "../lib/cn.ts"
import { Button } from "./Button.tsx"
import { Input } from "./Input.tsx"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  type TableDensity,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table.tsx"

type CellValue = string | number | Date | null | undefined

type SortDirection = "ascending" | "descending"

type DataTableSort = { column: string; direction: SortDirection }

type DataTableColumn<T> = {
  id: string
  header: string
  value: (row: T) => CellValue
  kind?: "text" | "number" | "date"
  format?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions
  cell?: (row: T) => JSX.Element
  sortable?: boolean
  searchable?: boolean
  truncate?: boolean
  hideBelow?: "sm" | "md" | "lg"
}

type DataTableLabels = {
  search: string
  empty: string
  noMatches: string
  clearSearch: string
  error: string
  retry: string
  actions: string
  selectPage: string
  selectRow: (label: string) => string
  selected: (count: number) => string
  clearSelection: string
  rowsPerPage: string
  range: (from: number, to: number, total: number) => string
  pagination: string
  previous: string
  next: string
}

type DataTableProps<T> = {
  caption: string
  captionVisible?: boolean
  columns: ReadonlyArray<DataTableColumn<T>>
  rows: ReadonlyArray<T>
  rowId: (row: T) => string
  rowLabel?: (row: T) => string
  locale?: string
  labels?: Partial<DataTableLabels>
  density?: TableDensity
  striped?: boolean
  stickyHeader?: boolean
  containerClass?: string
  class?: string
  searchable?: boolean
  defaultSort?: DataTableSort
  pageSizes?: ReadonlyArray<number>
  defaultPageSize?: number
  loading?: boolean
  error?: string | undefined
  onRetry?: () => void
  empty?: JSX.Element
  toolbar?: JSX.Element
  selectable?: boolean
  onSelectionChange?: (rows: T[]) => void
  bulkActions?: (rows: T[], clear: () => void) => JSX.Element
  rowActions?: (row: T) => JSX.Element
}

const defaultLabels: DataTableLabels = {
  search: "Search",
  empty: "Nothing here yet.",
  noMatches: "No rows match your search.",
  clearSearch: "Clear search",
  error: "The data couldn't be loaded.",
  retry: "Try again",
  actions: "Actions",
  selectPage: "Select all rows on this page",
  selectRow: (label) => `Select ${label}`,
  selected: (count) => `${count} selected`,
  clearSelection: "Clear selection",
  rowsPerPage: "Rows per page",
  range: (from, to, total) => (total === 0 ? "0 rows" : `${from}–${to} of ${total}`),
  pagination: "Pagination",
  previous: "Previous",
  next: "Next",
}

const hideClass = {
  sm: "hidden @xl/data-table:table-cell",
  md: "hidden @3xl/data-table:table-cell",
  lg: "hidden @5xl/data-table:table-cell",
} as const

const messageClass =
  "sticky start-0 grid w-[calc(100cqw-2px)] justify-items-center gap-3 px-3 py-10 text-center whitespace-normal"

const skeletonDelay = [
  "",
  "[animation-delay:75ms]",
  "[animation-delay:150ms]",
  "[animation-delay:225ms]",
  "[animation-delay:300ms]",
  "[animation-delay:375ms]",
  "[animation-delay:450ms]",
  "[animation-delay:525ms]",
  "[animation-delay:600ms]",
  "[animation-delay:675ms]",
] as const

const formatterFor = <T,>(column: DataTableColumn<T>, locale: string | undefined) => {
  if (column.kind === "number") {
    const format = new Intl.NumberFormat(locale, column.format as Intl.NumberFormatOptions)
    return (value: CellValue) => (typeof value === "number" ? format.format(value) : "")
  }
  if (column.kind === "date") {
    const format = new Intl.DateTimeFormat(
      locale,
      (column.format as Intl.DateTimeFormatOptions | undefined) ?? { dateStyle: "medium" },
    )
    return (value: CellValue) => (value instanceof Date ? format.format(value) : "")
  }
  return (value: CellValue) => (value == null ? "" : String(value))
}

const isEmpty = (value: CellValue) => value == null || value === ""

const compareWith = (collator: Intl.Collator) => (a: CellValue, b: CellValue) => {
  if (isEmpty(a)) return isEmpty(b) ? 0 : 1
  if (isEmpty(b)) return -1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  if (typeof a === "number" && typeof b === "number") return a - b
  return collator.compare(String(a), String(b))
}

const nextSort = (
  current: DataTableSort | undefined,
  column: string,
): DataTableSort | undefined => {
  if (current?.column !== column) return { column, direction: "ascending" }
  if (current.direction === "ascending") return { column, direction: "descending" }
  return undefined
}

function SortIcon(props: { direction: SortDirection | undefined }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class={cn(
        "size-3.5 shrink-0",
        props.direction ? "text-foreground" : "text-muted-foreground opacity-60",
      )}
    >
      <Switch fallback={<path d="M5 6l3-3 3 3M5 10l3 3 3-3" />}>
        <Match when={props.direction === "ascending"}>
          <path d="M8 13V3M4 7l4-4 4 4" />
        </Match>
        <Match when={props.direction === "descending"}>
          <path d="M8 3v10M4 9l4 4 4-4" />
        </Match>
      </Switch>
    </svg>
  )
}

function DataTable<T>(props: DataTableProps<T>) {
  const labels = createMemo(() => ({ ...defaultLabels, ...props.labels }))
  const [query, setQuery] = createSignal("")
  const [sort, setSort] = createSignal<DataTableSort | undefined>(() => props.defaultSort)
  const [page, setPage] = createSignal(1)
  const [pageSize, setPageSize] = createSignal(() => props.defaultPageSize ?? 10)
  const [selectedIds, setSelectedIds] = createSignal<ReadonlySet<string>>(new Set())

  const pageSizes = createMemo(() => props.pageSizes ?? [10, 25, 50])
  const collator = createMemo(
    () => new Intl.Collator(props.locale, { numeric: true, sensitivity: "base" }),
  )
  const formatters = createMemo(
    () => new Map(props.columns.map((column) => [column.id, formatterFor(column, props.locale)])),
  )
  const display = (column: DataTableColumn<T>, row: T) =>
    formatters().get(column.id)?.(column.value(row)) ?? ""

  const filtered = createMemo(() => {
    const needle = query().trim().toLocaleLowerCase(props.locale)
    if (!needle) return props.rows
    const columns = props.columns.filter((column) => column.searchable !== false)
    return props.rows.filter((row) =>
      columns.some((column) =>
        display(column, row).toLocaleLowerCase(props.locale).includes(needle),
      ),
    )
  })

  const sorted = createMemo(() => {
    const current = sort()
    const column = current && props.columns.find((c) => c.id === current.column)
    if (!current || !column) return filtered()
    const compare = compareWith(collator())
    const sign = current.direction === "ascending" ? 1 : -1
    return [...filtered()].sort((a, b) => {
      const left = column.value(a)
      const right = column.value(b)
      const order = compare(left, right)
      return isEmpty(left) || isEmpty(right) ? order : order * sign
    })
  })

  const pageCount = createMemo(() => Math.max(1, Math.ceil(sorted().length / pageSize())))
  const currentPage = createMemo(() => Math.min(page(), pageCount()))
  const pageRows = createMemo(() => {
    const start = (currentPage() - 1) * pageSize()
    return sorted().slice(start, start + pageSize())
  })
  const rangeText = createMemo(() => {
    const total = sorted().length
    const from = total === 0 ? 0 : (currentPage() - 1) * pageSize() + 1
    return labels().range(from, Math.min(currentPage() * pageSize(), total), total)
  })

  const selectedRows = createMemo(() =>
    props.rows.filter((row) => selectedIds().has(props.rowId(row))),
  )
  const pageSelection = createMemo<boolean | "indeterminate">(() => {
    const ids = pageRows().map(props.rowId)
    const count = ids.filter((id) => selectedIds().has(id)).length
    if (count === 0) return false
    return count === ids.length ? true : "indeterminate"
  })

  const commitSelection = (next: Set<string>) => {
    setSelectedIds(next)
    props.onSelectionChange?.(props.rows.filter((row) => next.has(props.rowId(row))))
  }
  const toggleRow = (id: string, checked: boolean) => {
    const next = new Set(selectedIds())
    if (checked) next.add(id)
    else next.delete(id)
    commitSelection(next)
  }
  const togglePage = (checked: boolean) => {
    const next = new Set(selectedIds())
    for (const id of pageRows().map(props.rowId)) {
      if (checked) next.add(id)
      else next.delete(id)
    }
    commitSelection(next)
  }
  const clearSelection = () => commitSelection(new Set())

  const search = (value: string) => {
    setQuery(value)
    setPage(1)
  }
  const sortBy = (column: string) => {
    setSort((current) => nextSort(current, column))
    setPage(1)
  }

  const showSearch = createMemo(
    () => props.searchable !== false && (props.rows.length > 0 || query() !== ""),
  )
  const columnCount = createMemo(
    () => props.columns.length + (props.selectable ? 1 : 0) + (props.rowActions ? 1 : 0),
  )
  const isSortable = (column: DataTableColumn<T>) => column.sortable !== false
  const alignOf = (column: DataTableColumn<T>) =>
    column.kind === "number" ? ("end" as const) : ("start" as const)
  const labelOf = (row: T) => {
    if (props.rowLabel) return props.rowLabel(row)
    const first = props.columns[0]
    return first ? display(first, row) : props.rowId(row)
  }
  const directionOf = (column: DataTableColumn<T>) =>
    sort()?.column === column.id ? sort()?.direction : undefined

  return (
    <div data-slot="data-table" class={cn("@container/data-table grid min-w-0 gap-3", props.class)}>
      <Show when={showSearch() || props.toolbar || selectedRows().length > 0}>
        <div data-slot="data-table-toolbar" class="flex flex-wrap items-center gap-2">
          <Show
            when={selectedRows().length > 0}
            fallback={
              <Show when={showSearch()}>
                <Input
                  type="search"
                  aria-label={labels().search}
                  placeholder={`${labels().search}…`}
                  value={query()}
                  onValueChange={(value: string) => search(value)}
                  class="w-full @xl/data-table:max-w-xs"
                />
              </Show>
            }
          >
            <p class="text-sm font-medium tabular-nums" aria-live="polite">
              {labels().selected(selectedRows().length)}
            </p>
            {props.bulkActions?.(selectedRows(), clearSelection)}
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              {labels().clearSelection}
            </Button>
          </Show>
          <Show when={props.toolbar}>
            <div class="ms-auto flex items-center gap-2">{props.toolbar}</div>
          </Show>
        </div>
      </Show>

      <Table
        density={props.density}
        striped={props.striped}
        stickyHeader={props.stickyHeader}
        containerClass={cn("rounded-lg border", props.containerClass)}
        aria-busy={props.loading ? "true" : undefined}
      >
        <TableCaption class={props.captionVisible ? undefined : "sr-only"}>
          {props.caption}
        </TableCaption>
        <TableHeader>
          <tr>
            <Show when={props.selectable}>
              <TableHead>
                <Checkbox
                  aria-label={labels().selectPage}
                  checked={pageSelection()}
                  disabled={pageRows().length === 0}
                  onCheckedChange={(next) => togglePage(next === true)}
                >
                  <CheckboxIndicator />
                </Checkbox>
              </TableHead>
            </Show>
            <For each={props.columns}>
              {(column) => (
                <TableHead
                  align={alignOf(column)}
                  aria-sort={directionOf(column)}
                  class={column.hideBelow ? hideClass[column.hideBelow] : undefined}
                >
                  <Show when={isSortable(column)} fallback={column.header}>
                    <button
                      type="button"
                      data-slot="data-table-sort"
                      class={cn(
                        "-mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-medium hover:bg-background/60 pointer-coarse:min-h-11",
                        alignOf(column) === "end" && "flex-row-reverse",
                      )}
                      onClick={() => sortBy(column.id)}
                    >
                      {column.header}
                      <SortIcon direction={directionOf(column)} />
                    </button>
                  </Show>
                </TableHead>
              )}
            </For>
            <Show when={props.rowActions}>
              <TableHead align="end">
                <span class="sr-only">{labels().actions}</span>
              </TableHead>
            </Show>
          </tr>
        </TableHeader>
        <TableBody>
          <Switch
            fallback={
              <For each={pageRows()}>
                {(row) => (
                  <TableRow
                    class="group/row"
                    data-state={selectedIds().has(props.rowId(row)) ? "selected" : undefined}
                  >
                    <Show when={props.selectable}>
                      <TableCell>
                        <Checkbox
                          aria-label={labels().selectRow(labelOf(row))}
                          checked={selectedIds().has(props.rowId(row))}
                          onCheckedChange={(next) => toggleRow(props.rowId(row), next === true)}
                        >
                          <CheckboxIndicator />
                        </Checkbox>
                      </TableCell>
                    </Show>
                    <For each={props.columns}>
                      {(column) => (
                        <TableCell
                          align={alignOf(column)}
                          numeric={column.kind === "number" || column.kind === "date"}
                          class={column.hideBelow ? hideClass[column.hideBelow] : undefined}
                        >
                          <Show
                            when={column.truncate}
                            fallback={column.cell ? column.cell(row) : display(column, row)}
                          >
                            <span class="block max-w-64 truncate" title={display(column, row)}>
                              {column.cell ? column.cell(row) : display(column, row)}
                            </span>
                          </Show>
                        </TableCell>
                      )}
                    </For>
                    <Show when={props.rowActions}>
                      <TableCell align="end">
                        <div
                          data-slot="data-table-row-actions"
                          class="inline-flex items-center gap-1 opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100 pointer-coarse:opacity-100"
                        >
                          {props.rowActions?.(row)}
                        </div>
                      </TableCell>
                    </Show>
                  </TableRow>
                )}
              </For>
            }
          >
            <Match when={props.error}>
              <tr>
                <td colspan={columnCount()} class="p-0">
                  <div role="alert" class={messageClass}>
                    <p class="text-sm font-medium text-destructive">{props.error}</p>
                    <Show when={props.onRetry}>
                      <Button variant="outline" size="sm" onClick={() => props.onRetry?.()}>
                        {labels().retry}
                      </Button>
                    </Show>
                  </div>
                </td>
              </tr>
            </Match>
            <Match when={props.loading && props.rows.length === 0}>
              <Repeat count={Math.min(pageSize(), skeletonDelay.length)}>
                {(index) => (
                  <TableRow aria-hidden="true" data-slot="data-table-skeleton">
                    <Show when={props.selectable}>
                      <TableCell>
                        <span class="block size-4 rounded-sm bg-foreground/10" />
                      </TableCell>
                    </Show>
                    <For each={props.columns}>
                      {(column) => (
                        <TableCell
                          class={column.hideBelow ? hideClass[column.hideBelow] : undefined}
                        >
                          <span
                            class={cn(
                              "block h-4 rounded-md bg-foreground/10 motion-safe:animate-pulse",
                              skeletonDelay[index],
                              column.kind === "number" ? "ms-auto w-12" : "w-3/4 max-w-48",
                            )}
                          />
                        </TableCell>
                      )}
                    </For>
                    <Show when={props.rowActions}>
                      <TableCell />
                    </Show>
                  </TableRow>
                )}
              </Repeat>
            </Match>
            <Match when={props.rows.length === 0}>
              <tr>
                <td colspan={columnCount()} class="p-0">
                  <div class={cn(messageClass, "text-muted-foreground")}>
                    {props.empty ?? labels().empty}
                  </div>
                </td>
              </tr>
            </Match>
            <Match when={sorted().length === 0}>
              <tr>
                <td colspan={columnCount()} class="p-0">
                  <div class={messageClass}>
                    <p class="text-sm text-muted-foreground">{labels().noMatches}</p>
                    <Button variant="outline" size="sm" onClick={() => search("")}>
                      {labels().clearSearch}
                    </Button>
                  </div>
                </td>
              </tr>
            </Match>
          </Switch>
        </TableBody>
      </Table>

      <Show when={!props.error && props.rows.length > 0}>
        <div
          data-slot="data-table-footer"
          class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm"
        >
          <p class="text-muted-foreground tabular-nums" aria-live="polite">
            {rangeText()}
          </p>
          <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Select
              value={String(pageSize())}
              onValueChange={(value) => {
                if (value == null) return
                setPageSize(Number(value))
                setPage(1)
              }}
            >
              <div class="flex items-center gap-2">
                <SelectLabel class="text-muted-foreground">{labels().rowsPerPage}</SelectLabel>
                <SelectTrigger class="min-w-18">
                  <SelectValue />
                </SelectTrigger>
              </div>
              <SelectContent>
                <For each={pageSizes()}>
                  {(size) => <SelectItem value={String(size)}>{String(size)}</SelectItem>}
                </For>
              </SelectContent>
            </Select>
            <Show when={pageCount() > 1}>
              <Pagination
                aria-label={labels().pagination}
                page={currentPage()}
                pageCount={pageCount()}
                onPageChange={(next) => setPage(next)}
              >
                <PaginationList class="flex items-center gap-1">
                  {({ items }) => (
                    <>
                      <PaginationItem>
                        <PaginationPrevious data-variant="ghost">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m15 18-6-6 6-6" />
                          </svg>
                          <span class="sr-only">{labels().previous}</span>
                        </PaginationPrevious>
                      </PaginationItem>
                      <For each={items}>
                        {(item) => (
                          <PaginationItem class="hidden @xl/data-table:list-item">
                            <Show
                              when={typeof item === "number" ? item : undefined}
                              fallback={<PaginationEllipsis />}
                            >
                              {(number) => <PaginationLink data-variant="ghost" page={number()} />}
                            </Show>
                          </PaginationItem>
                        )}
                      </For>
                      <PaginationItem>
                        <PaginationNext data-variant="ghost">
                          <span class="sr-only">{labels().next}</span>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                          >
                            <path d="m9 18 6-6-6-6" />
                          </svg>
                        </PaginationNext>
                      </PaginationItem>
                    </>
                  )}
                </PaginationList>
              </Pagination>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}

export {
  DataTable,
  type DataTableColumn,
  type DataTableLabels,
  type DataTableProps,
  type DataTableSort,
}
