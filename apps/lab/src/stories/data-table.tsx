import { Button, DataTable, type DataTableColumn, type TableDensity } from "@app/ui"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control"
import { Switch, SwitchThumb } from "@ui-sdk/solid/switch"
import { createSignal } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

type Invoice = {
  id: string
  customer: string
  email: string
  status: "Paid" | "Pending" | "Overdue"
  amount: number
  issued: Date
}

const CUSTOMERS = [
  "Acme Corporation",
  "Globex",
  "Initech",
  "Umbrella Health",
  "Stark Industries",
  "Wayne Enterprises",
  "Hooli",
  "Soylent Foods",
  "Wonka Confectionery International Holdings",
  "Tyrell Corporation",
  "Cyberdyne Systems",
  "Massive Dynamic",
  "Vandelay Industries",
  "Oscorp",
] as const

const STATUSES = ["Paid", "Pending", "Overdue"] as const

const invoices: ReadonlyArray<Invoice> = Array.from({ length: 42 }, (_, index) => {
  const customer = CUSTOMERS[index % CUSTOMERS.length] ?? "Acme Corporation"
  return {
    id: `INV-${String(1001 + index)}`,
    customer,
    email: `billing@${customer.split(" ")[0]?.toLowerCase()}.example`,
    status: STATUSES[(index * 7) % STATUSES.length] ?? "Paid",
    amount: Math.round(((index * 7919) % 50000) + 1250) / 10,
    issued: new Date(Date.UTC(2026, (index * 5) % 12, ((index * 11) % 27) + 1)),
  }
})

const statusClass = {
  Paid: "cn-badge-variant-secondary",
  Pending: "cn-badge-variant-outline",
  Overdue: "cn-badge-variant-destructive",
} as const

const columns: ReadonlyArray<DataTableColumn<Invoice>> = [
  { id: "id", header: "Invoice", value: (row) => row.id },
  { id: "customer", header: "Customer", value: (row) => row.customer, truncate: true },
  { id: "email", header: "Email", value: (row) => row.email, hideBelow: "lg" },
  {
    id: "status",
    header: "Status",
    value: (row) => row.status,
    cell: (row) => (
      <span class={`cn-badge inline-flex items-center ${statusClass[row.status]}`}>
        {row.status}
      </span>
    ),
  },
  {
    id: "issued",
    header: "Issued",
    kind: "date",
    value: (row) => row.issued,
    format: { dateStyle: "medium", timeZone: "UTC" },
    hideBelow: "md",
  },
  {
    id: "amount",
    header: "Amount",
    kind: "number",
    value: (row) => row.amount,
    format: { style: "currency", currency: "USD" },
  },
]

const rowActions = (row: Invoice) => (
  <Button variant="ghost" size="xs" aria-label={`Open ${row.id}`}>
    Open
  </Button>
)

function DataTables() {
  const [density, setDensity] = createSignal<TableDensity>("regular")
  const [striped, setStriped] = createSignal(false)
  const [loading, setLoading] = createSignal(true)

  return (
    <div class="style-nova grid gap-6">
      <Specimen label="Invoices">
        <div class="grid w-full gap-4">
          <div class="flex flex-wrap items-center gap-4 text-sm">
            <SegmentedControl
              aria-label="Density"
              value={density()}
              onValueChange={(value) => value && setDensity(value as TableDensity)}
            >
              <SegmentedControlIndicator />
              <SegmentedControlItem value="condensed">Condensed</SegmentedControlItem>
              <SegmentedControlItem value="regular">Regular</SegmentedControlItem>
              <SegmentedControlItem value="relaxed">Relaxed</SegmentedControlItem>
            </SegmentedControl>
            <label class="flex items-center gap-2">
              <Switch checked={striped()} onCheckedChange={(next) => setStriped(next)}>
                <SwitchThumb />
              </Switch>
              Striped rows
            </label>
          </div>
          <DataTable
            caption="Invoices"
            columns={columns}
            rows={invoices}
            rowId={(row) => row.id}
            rowLabel={(row) => row.id}
            locale="en-US"
            density={density()}
            striped={striped()}
            stickyHeader
            containerClass="max-h-[28rem]"
            selectable
            defaultSort={{ column: "issued", direction: "descending" }}
            rowActions={rowActions}
            bulkActions={(rows, clear) => (
              <Button variant="outline" size="sm" onClick={clear}>
                Mark {rows.length} as paid
              </Button>
            )}
            toolbar={
              <Button variant="outline" size="sm">
                Export CSV
              </Button>
            }
          />
        </div>
      </Specimen>

      <Specimen label="Loading">
        <div class="grid w-full gap-3">
          <div>
            <Button variant="outline" size="sm" onClick={() => setLoading((value) => !value)}>
              {loading() ? "Finish loading" : "Load again"}
            </Button>
          </div>
          <DataTable
            caption="Invoices loading"
            columns={columns}
            rows={loading() ? [] : invoices.slice(0, 5)}
            rowId={(row) => row.id}
            locale="en-US"
            loading={loading()}
            defaultPageSize={5}
            pageSizes={[5, 10]}
          />
        </div>
      </Specimen>

      <Specimen label="Empty">
        <div class="w-full">
          <DataTable
            caption="No invoices"
            columns={columns}
            rows={[]}
            rowId={(row) => row.id}
            empty="No invoices yet. Invoices you send appear here."
          />
        </div>
      </Specimen>

      <Specimen label="Error">
        <div class="w-full">
          <DataTable
            caption="Invoices failed to load"
            columns={columns}
            rows={[]}
            rowId={(row) => row.id}
            searchable={false}
            error="Invoices couldn't be loaded. Check your connection and try again."
            onRetry={() => undefined}
          />
        </div>
      </Specimen>
    </div>
  )
}

export default { group: "Display", title: "Data table", view: DataTables } satisfies Story
