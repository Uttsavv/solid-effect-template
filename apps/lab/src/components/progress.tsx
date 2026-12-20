import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@ui-sdk/solid/meter"
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "@ui-sdk/solid/progress"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Progresses() {
  return (
    <div class="grid gap-6">
      <Specimen label="Progress" stack>
        <Progress value={40}>
          <ProgressLabel>Exporting video</ProgressLabel>
          <ProgressValue />
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
        <Progress value={null}>
          <ProgressLabel>Connecting</ProgressLabel>
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      </Specimen>
      <Specimen label="Meter" stack>
        <Meter value={72}>
          <MeterLabel>Storage used</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
      </Specimen>
    </div>
  )
}

export default { group: "Feedback", title: "Progress and meter", view: Progresses } satisfies Story
