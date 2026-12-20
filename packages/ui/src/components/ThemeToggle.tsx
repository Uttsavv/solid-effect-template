import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/solid/segmented-control"
import { createSignal, onSettled } from "solid-js"

export type Theme = "system" | "light" | "dark"

const STORAGE_KEY = "theme"

const apply = (theme: Theme) => {
  if (theme === "system") document.documentElement.removeAttribute("data-theme")
  else document.documentElement.dataset.theme = theme
}

export type ThemeToggleLabels = { label: string; system: string; light: string; dark: string }

const defaultLabels: ThemeToggleLabels = {
  label: "Theme",
  system: "Auto",
  light: "Light",
  dark: "Dark",
}

export function ThemeToggle(props: { labels?: ThemeToggleLabels }) {
  const labels = () => props.labels ?? defaultLabels
  const [theme, setTheme] = createSignal<Theme>("system")

  onSettled(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === "light" || stored === "dark") setTheme(stored)
  })

  const choose = (next: Theme) => {
    setTheme(next)
    apply(next)
    if (next === "system") localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, next)
  }

  return (
    <SegmentedControl
      aria-label={labels().label}
      value={theme()}
      onValueChange={(value) => choose((value ?? "system") as Theme)}
    >
      <SegmentedControlItem value="system" class="min-h-8 min-w-12">
        {labels().system}
      </SegmentedControlItem>
      <SegmentedControlItem value="light" class="min-h-8 min-w-12">
        {labels().light}
      </SegmentedControlItem>
      <SegmentedControlItem value="dark" class="min-h-8 min-w-12">
        {labels().dark}
      </SegmentedControlItem>
    </SegmentedControl>
  )
}

export const themeBootScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`
