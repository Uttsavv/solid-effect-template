import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@ui-sdk/solid/alert-dialog"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function AlertDialogs() {
  return (
    <Specimen label="Alert dialog">
      <AlertDialog>
        <AlertDialogTrigger data-variant="destructive">Delete project</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>
            The project and its files will be deleted for everyone.
          </AlertDialogDescription>
          <AlertDialogClose>Cancel</AlertDialogClose>
          <AlertDialogClose value="confirm" data-variant="destructive">
            Delete
          </AlertDialogClose>
        </AlertDialogContent>
      </AlertDialog>
    </Specimen>
  )
}

export default { group: "Overlays", title: "Alert dialog", view: AlertDialogs } satisfies Story
