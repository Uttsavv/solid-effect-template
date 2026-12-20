import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { DocSection, Guidance } from "../Doc.tsx"

const THEMES = [
  {
    name: "Light",
    attr: "light",
    note: "Default for daytime and print.",
  },
  {
    name: "Dark",
    attr: "dark",
    note: "Charcoal surfaces with lighter cards. Auto uses it at night.",
  },
  {
    name: "Darker",
    attr: "darker",
    note: "True black page for OLED screens and dim rooms.",
  },
]

function Preview(props: { theme: string }) {
  return (
    <div
      data-theme={props.theme}
      class="grid gap-3 rounded-xl border border-border bg-background p-4 text-foreground"
    >
      <div class="grid gap-1 rounded-lg border border-border bg-card p-3 text-card-foreground">
        <p class="text-sm font-medium">Weekly review</p>
        <p class="text-xs text-muted-foreground">Edited 2 minutes ago</p>
      </div>
      <div class="flex gap-2">
        <span class="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
          Save
        </span>
        <span class="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
          Cancel
        </span>
      </div>
    </div>
  )
}

function Themes() {
  return (
    <div class="grid gap-12">
      <DocSection
        title="Available themes"
        lead="Auto follows the operating system. Light, Dark and Darker are stored in localStorage and set as data-theme on the html element before the first paint, so there is no flash."
      >
        <div class="grid gap-6 md:grid-cols-3">
          <For each={THEMES}>
            {(theme) => (
              <figure class="grid gap-2">
                <Preview theme={theme.attr} />
                <figcaption class="grid gap-0.5">
                  <span class="text-sm font-medium">{theme.name}</span>
                  <code class="font-mono text-xs text-muted-foreground">
                    data-theme="{theme.attr}"
                  </code>
                  <span class="text-sm text-muted-foreground">{theme.note}</span>
                </figcaption>
              </figure>
            )}
          </For>
        </div>
      </DocSection>
      <DocSection
        title="How it works"
        lead="Every colour token is written once with light-dark(), so a component never needs a dark: variant for colour. Dark is charcoal; Darker overrides five tokens on top of it for a true-black page with near-black cards. The data-theme attribute works on any element, which is how these previews are drawn. The dark: Tailwind variant matches both Dark and Darker for the rare non-colour difference."
      />
      <DocSection title="Usage">
        <Guidance
          do={[
            "Use role tokens and let light-dark() pick the value.",
            "Check every new page in light and dark; the lab's axe tests run both.",
            "Use the ThemeToggle from @app/ui so the choice is stored the same way everywhere.",
          ]}
          dont={[
            "Write dark:bg-... overrides for colours that already have a token.",
            "Read the theme in JavaScript to pick colours.",
            "Assume dark means black; Darker is the only true-black theme.",
          ]}
        />
      </DocSection>
    </div>
  )
}

export default {
  title: "Themes",
  order: 7,
  summary: "Auto, Light, Dark and Darker, built from the same tokens with light-dark().",
  view: Themes,
} satisfies Story
