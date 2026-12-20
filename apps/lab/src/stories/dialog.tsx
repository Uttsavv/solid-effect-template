import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/solid/dialog"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Dialogs() {
  return (
    <Specimen label="Dialog">
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <DialogTitle>Project details</DialogTitle>
          <DialogDescription>Review the details before continuing.</DialogDescription>
          <DialogClose>Close</DialogClose>
        </DialogContent>
      </Dialog>
    </Specimen>
  )
}

export default { group: "Overlays", title: "Dialog", view: Dialogs } satisfies Story
