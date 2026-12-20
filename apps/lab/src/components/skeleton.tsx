import { Button, Card, CardContent, Skeleton } from "@app/ui"
import { createSignal, Show } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Profile() {
  return (
    <div class="flex items-center gap-3">
      <div class="grid size-10 place-items-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
        AL
      </div>
      <div class="grid">
        <p class="text-sm leading-5 font-medium">Ada Lovelace</p>
        <p class="text-sm leading-5 text-muted-foreground">Analyst, Engine Co.</p>
      </div>
    </div>
  )
}

function ProfilePlaceholder() {
  return (
    <div class="flex items-center gap-3">
      <Skeleton class="size-10 rounded-full" />
      <div class="grid">
        <div class="flex h-5 items-center">
          <Skeleton class="h-3.5 w-28" />
        </div>
        <div class="flex h-5 items-center">
          <Skeleton class="h-3 w-40" />
        </div>
      </div>
    </div>
  )
}

function Skeletons() {
  const [loaded, setLoaded] = createSignal(false)

  return (
    <div class="grid gap-6">
      <Specimen label="Shapes" stack>
        <Skeleton class="h-4 w-3/4" />
        <Skeleton class="h-4 w-1/2" />
        <div class="flex items-center gap-3">
          <Skeleton class="size-10 rounded-full" />
          <Skeleton class="h-8 w-24" />
          <Skeleton class="h-24 flex-1 rounded-xl" />
        </div>
      </Specimen>
      <Specimen label="Same size as the content it stands in for" stack>
        <Card size="sm">
          <CardContent>
            <div role="status">
              <Show when={loaded()} fallback={<ProfilePlaceholder />}>
                <Profile />
              </Show>
              <span class="sr-only">{loaded() ? "Profile loaded" : "Loading profile"}</span>
            </div>
          </CardContent>
        </Card>
        <Button
          variant="outline"
          class="justify-self-start"
          onClick={() => setLoaded((value) => !value)}
        >
          {loaded() ? "Show loading" : "Show content"}
        </Button>
      </Specimen>
    </div>
  )
}

export default { group: "Feedback", title: "Skeleton", view: Skeletons } satisfies Story
