import { Card, CardContent, Shimmer } from "@app/ui"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Shimmers() {
  return (
    <div class="grid gap-6">
      <Specimen label="Pending text">
        <p role="status" class="text-sm">
          <Shimmer>Loading…</Shimmer>
        </p>
        <p class="text-base font-medium">
          <Shimmer>Thinking…</Shimmer>
        </p>
        <p class="text-lg">
          <Shimmer>Generating summary</Shimmer>
        </p>
      </Specimen>
      <Specimen label="Inside a row that is still saving" stack>
        <Card size="sm">
          <CardContent class="flex items-start justify-between gap-4">
            <p class="font-medium">Quarterly plan</p>
            <Shimmer class="text-sm">Saving…</Shimmer>
          </CardContent>
        </Card>
      </Specimen>
    </div>
  )
}

export default { group: "Feedback", title: "Shimmer", view: Shimmers } satisfies Story
