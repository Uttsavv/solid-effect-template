import { Button, Skeleton } from "@app/ui"
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/solid/progress"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"
import { Specimen } from "../Specimen.tsx"

const wait = () => new Promise((resolve) => setTimeout(resolve, 1500))

function LoadingStates() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="Pick by duration"
        lead="Under a second, show nothing. Up to a few seconds, show that the action is pending where it happened. Longer, show progress."
      >
        <Specimen label="Pending action (under 3 s)">
          <Button onClick={wait}>Save note</Button>
          <span class="text-sm text-muted-foreground">Click to see the pending state.</span>
        </Specimen>
        <Specimen label="Known progress (longer tasks)" stack>
          <Progress value={64}>
            <ProgressLabel>Exporting notes</ProgressLabel>
            <ProgressValue />
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
          </Progress>
        </Specimen>
        <Specimen label="First load: placeholders shaped like the content" stack>
          <div aria-hidden="true" class="flex items-center gap-3">
            <Skeleton class="size-10 rounded-full" />
            <div class="grid gap-2">
              <Skeleton class="h-3.5 w-32" />
              <Skeleton class="h-3 w-48" />
            </div>
          </div>
        </Specimen>
        <Specimen label="Refreshing content that is already on screen" stack>
          <div class="grid gap-1 rounded-lg border border-border p-3">
            <p class="text-sm font-medium">Weekly review</p>
            <p class="text-xs text-muted-foreground">Edited 2 minutes ago</p>
          </div>
          <p role="status" class="text-xs text-muted-foreground">
            Updating…
          </p>
        </Specimen>
      </DocSection>
      <DocSection title="Usage">
        <Guidance
          do={[
            "Keep existing content visible while it refreshes.",
            "Show placeholders shaped like the content that will arrive.",
            "Announce long waits with a status message for screen readers.",
            "Go straight to the result when reduced motion is on.",
          ]}
          dont={[
            "Replace the whole page with a spinner.",
            "Flash a loader for requests that finish in under a second.",
            "Let people send the same action twice while it is pending.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Loading states",
  summary: "How to show waiting without hiding work or making the page jump.",
  view: LoadingStates,
} satisfies Story
