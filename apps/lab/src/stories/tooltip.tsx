import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/solid/tooltip"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Tooltips() {
  return (
    <Specimen label="Tooltip">
      <Tooltip>
        <TooltipTrigger>Share</TooltipTrigger>
        <TooltipContent>Anyone with the link can view</TooltipContent>
      </Tooltip>
    </Specimen>
  )
}

export default { group: "Overlays", title: "Tooltip", view: Tooltips } satisfies Story
