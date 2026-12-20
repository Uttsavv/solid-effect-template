import { Input } from "@app/ui"
import { Field, FieldLabel } from "@ui-sdk/solid/field"
import { useI18n } from "../../i18n/index.tsx"
import { TrackFeature, track } from "../../lib/analytics.tsx"

export function NoteSearch(props: { readonly onSearch: (query: string) => void }) {
  const { t } = useI18n()
  let used = false
  const onInput = (event: InputEvent) => {
    if (!used) track("notes.search", "used")
    used = true
    props.onSearch((event.currentTarget as HTMLInputElement).value)
  }
  return (
    <TrackFeature name="notes.search">
      <search>
        <Field name="q" class="cn-field flex flex-col">
          <FieldLabel class="cn-label cn-field-label">{t("notes.search")}</FieldLabel>
          <Input type="search" autocomplete="off" class="h-9" onInput={onInput} />
        </Field>
      </search>
    </TrackFeature>
  )
}
