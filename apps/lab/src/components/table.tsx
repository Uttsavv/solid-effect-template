import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@app/ui"
import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

const plans = [
  { name: "Starter", seats: 3, price: 0 },
  { name: "Team", seats: 25, price: 240 },
  { name: "Business", seats: 100, price: 1180 },
  { name: "Enterprise", seats: 1000, price: 9600 },
] as const

function Tables() {
  return (
    <div class="style-vega grid gap-6">
      <Specimen label="Static table">
        <div class="w-full">
          <Table containerClass="rounded-lg border">
            <TableCaption>Plans, billed yearly</TableCaption>
            <TableHeader>
              <tr>
                <TableHead>Plan</TableHead>
                <TableHead align="end">Seats</TableHead>
                <TableHead align="end">Price</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              <For each={plans}>
                {(plan) => (
                  <TableRow>
                    <TableHead scope="row">{plan.name}</TableHead>
                    <TableCell numeric>{plan.seats.toLocaleString("en-US")}</TableCell>
                    <TableCell numeric>{usd.format(plan.price)}</TableCell>
                  </TableRow>
                )}
              </For>
            </TableBody>
            <TableFooter>
              <tr>
                <TableHead scope="row">Total</TableHead>
                <TableCell numeric>
                  {plans.reduce((sum, plan) => sum + plan.seats, 0).toLocaleString("en-US")}
                </TableCell>
                <TableCell numeric>
                  {usd.format(plans.reduce((sum, plan) => sum + plan.price, 0))}
                </TableCell>
              </tr>
            </TableFooter>
          </Table>
        </div>
      </Specimen>
    </div>
  )
}

export default { group: "Display", title: "Table", view: Tables } satisfies Story
