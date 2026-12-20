import { Field, FieldLabel } from "@ui-sdk/solid/field"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "@ui-sdk/solid/slider"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

function Sliders() {
  return (
    <Specimen label="Slider" stack>
      <Field>
        <FieldLabel>Volume</FieldLabel>
        <Slider defaultValue={50}>
          <SliderValue />
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
      <Field>
        <FieldLabel>Price range</FieldLabel>
        <Slider defaultValue={[20, 80]} format={{ style: "currency", currency: "USD" }}>
          <SliderValue />
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb index={0} aria-label="Minimum price" />
              <SliderThumb index={1} aria-label="Maximum price" />
            </SliderTrack>
          </SliderControl>
        </Slider>
      </Field>
    </Specimen>
  )
}

export default { group: "Inputs", title: "Slider", view: Sliders } satisfies Story
