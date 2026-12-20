import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/solid/segmented-control"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Segmented() {
  return (
    <Specimen label="Segmented control">
      <SegmentedControl aria-label="View" defaultValue="list">
        <SegmentedControlIndicator />
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
        <SegmentedControlItem value="board">Board</SegmentedControlItem>
      </SegmentedControl>
    </Specimen>
  )
}

export default { group: "Actions", title: "Segmented control", view: Segmented } satisfies Story
