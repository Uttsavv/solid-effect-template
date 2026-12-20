import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/solid/popover"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Popovers() {
  return (
    <Specimen label="Popover">
      <Popover>
        <PopoverTrigger>Share</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Share this document</PopoverTitle>
          <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>
    </Specimen>
  )
}

export default { group: "Overlays", title: "Popover", view: Popovers } satisfies Story
