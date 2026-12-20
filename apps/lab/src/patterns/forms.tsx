import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  TextField,
} from "@app/ui"
import { createSignal } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"

type Errors = Partial<Record<"name" | "email" | "password", string>>

const validate = (data: FormData): Errors => {
  const errors: Errors = {}
  if (!String(data.get("name") ?? "").trim()) errors.name = "Enter your name."
  if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") ?? ""))) {
    errors.email = "Enter an email address like ada@example.com."
  }
  if (String(data.get("password") ?? "").length < 12) {
    errors.password = "Use 12 characters or more."
  }
  return errors
}

function Forms() {
  const [errors, setErrors] = createSignal<Errors>({})
  const [status, setStatus] = createSignal("")

  const submit = async (event: SubmitEvent) => {
    event.preventDefault()
    const form = event.currentTarget as HTMLFormElement
    const found = validate(new FormData(form))
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      setStatus("")
      form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 800))
    setStatus("Account created. This is a demo, so nothing was saved.")
  }

  return (
    <div class="grid gap-12">
      <DocSection
        title="Example"
        lead="Submit it empty to see validation, then fill it in to see the pending and success states."
      >
        <Card class="max-w-md">
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <CardDescription>All fields are required.</CardDescription>
          </CardHeader>
          <CardContent>
            <form class="grid gap-4" novalidate onSubmit={submit}>
              <TextField name="name" label="Name" autocomplete="name" error={errors().name} />
              <TextField
                name="email"
                type="email"
                label="Email"
                autocomplete="email"
                error={errors().email}
              />
              <TextField
                name="password"
                type="password"
                label="Password"
                description="12 characters or more."
                autocomplete="new-password"
                error={errors().password}
              />
              <Button type="submit" class="justify-self-start">
                Create account
              </Button>
              <p role="status" class="text-sm text-success">
                {status()}
              </p>
            </form>
          </CardContent>
        </Card>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Put the label above the field and the hint under it.",
            "Validate on submit, then move focus to the first field with an error.",
            "Say how to fix an error, next to the field it belongs to.",
            "Keep what people typed when a save fails.",
          ]}
          dont={[
            "Use placeholders as labels.",
            "Show errors while someone is still typing their first value.",
            "Clear the form after an error.",
            "Mark optional and required fields both; mark the minority.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Forms",
  summary: "Labels, hints, validation and submit states, composed from Text field and Button.",
  view: Forms,
} satisfies Story
