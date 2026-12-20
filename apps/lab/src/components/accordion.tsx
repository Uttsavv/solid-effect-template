import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@ui-sdk/solid/accordion"
import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const ITEMS = [
  { value: "shipping", title: "Shipping", body: "Orders arrive in five to seven days." },
  { value: "returns", title: "Returns", body: "Return anything within thirty days." },
  { value: "support", title: "Support", body: "Write to us any time." },
]

function Accordions() {
  return (
    <Specimen label="Accordion" stack>
      <Accordion defaultValue={["shipping"]}>
        <For each={ITEMS}>
          {(item) => (
            <AccordionItem value={item.value}>
              <AccordionHeader>
                <AccordionTrigger>{item.title}</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>{item.body}</AccordionPanel>
            </AccordionItem>
          )}
        </For>
      </Accordion>
    </Specimen>
  )
}

export default { group: "Data display", title: "Accordion", view: Accordions } satisfies Story
