import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/solid/segmented-control"
import { createSignal, For, onSettled } from "solid-js"

export const themes = ["system", "light", "dark", "darker"] as const

export type Theme = (typeof themes)[number]

type StoredTheme = Exclude<Theme, "system">

const STORAGE_KEY = "theme"

const stored = themes.filter((theme): theme is StoredTheme => theme !== "system")

const isStored = (value: string | null): value is StoredTheme =>
  (stored as ReadonlyArray<string | null>).includes(value)

const apply = (theme: Theme) => {
  if (theme === "system") document.documentElement.removeAttribute("data-theme")
  else document.documentElement.dataset.theme = theme
}

export type ThemeToggleLabels = {
  label: string
  system: string
  light: string
  dark: string
  darker?: string
}

const defaultLabels: Required<ThemeToggleLabels> = {
  label: "Theme",
  system: "Auto",
  light: "Light",
  dark: "Dark",
  darker: "Darker",
}

export function ThemeToggle(props: { labels?: ThemeToggleLabels }) {
  const labels = (): Required<ThemeToggleLabels> => ({ ...defaultLabels, ...props.labels })
  const [theme, setTheme] = createSignal<Theme>("system")

  onSettled(() => {
    const value = localStorage.getItem(STORAGE_KEY)
    if (isStored(value)) setTheme(value)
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
      <For each={themes}>
        {(value) => (
          <SegmentedControlItem value={value} class="min-h-8 min-w-12">
            {labels()[value]}
          </SegmentedControlItem>
        )}
      </For>
    </SegmentedControl>
  )
}

export const themeBootScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(${JSON.stringify(stored)}.indexOf(t)>-1)document.documentElement.dataset.theme=t}catch(e){}`
