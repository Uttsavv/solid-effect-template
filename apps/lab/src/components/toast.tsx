import { Button } from "@ui-sdk/solid/button"
import {
  createToaster,
  Toast,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/solid/toast"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Toasts() {
  const toast = createToaster()
  return (
    <Specimen label="Toast">
      <Button onClick={() => toast("Event created", { description: "Friday at 10:00 AM" })}>
        Show toast
      </Button>
      <ToastRegion toaster={toast}>
        {() => (
          <Toast>
            <ToastTitle />
            <ToastDescription />
            <ToastClose aria-label="Dismiss">×</ToastClose>
          </Toast>
        )}
      </ToastRegion>
    </Specimen>
  )
}

export default { group: "Feedback", title: "Toast", view: Toasts } satisfies Story
