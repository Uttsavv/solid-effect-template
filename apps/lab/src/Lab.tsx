import { ThemeToggle } from "@app/ui"
import { Dynamic } from "@solidjs/web"
import { Input } from "@ui-sdk/solid/input"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/solid/segmented-control"
import { createMemo, createSignal, Errored, For, onSettled, Show } from "solid-js"
import { type Entry, entries, groups } from "./catalog.ts"

const idFromHash = () => location.hash.replace(/^#\/?/, "") || (entries[0]?.id ?? "")

export function Lab() {
  const [current, setCurrent] = createSignal(idFromHash())
  const [filter, setFilter] = createSignal("")
  const [dir, setDir] = createSignal<"ltr" | "rtl">("ltr")

  onSettled(() => {
    const sync = () => setCurrent(idFromHash())
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  })

  const visible = createMemo(() => {
    const query = filter().trim().toLowerCase()
    const list = query
      ? entries.filter((e) => `${e.group} ${e.title}`.toLowerCase().includes(query))
      : entries
    return groups(list)
  })

  const entry = createMemo<Entry | undefined>(() => entries.find((e) => e.id === current()))

  const chooseDir = (next: "ltr" | "rtl") => {
    setDir(next)
    document.documentElement.dir = next
  }

  return (
    <div class="grid min-h-dvh grid-cols-[16rem_1fr]">
      <aside class="sticky top-0 grid h-dvh content-start gap-4 overflow-y-auto border-e border-border bg-surface p-4">
        <a href="#/" class="text-lg font-semibold text-fg no-underline">
          Lab
        </a>
        <Input
          type="search"
          aria-label="Filter stories"
          placeholder="Filter…"
          value={filter()}
          onValueChange={(value) => setFilter(value)}
        />
        <nav aria-label="Stories" class="grid gap-4">
          <For each={visible()}>
            {(section) => (
              <div class="grid gap-1">
                <p class="text-xs font-medium tracking-wide text-muted-fg uppercase">
                  {section.group}
                </p>
                <ul class="grid">
                  <For each={section.entries}>
                    {(item) => (
                      <li>
                        <a
                          href={`#/${item.id}`}
                          aria-current={item.id === current() ? "page" : undefined}
                          class="block rounded-sm px-2 py-1 text-sm text-fg no-underline hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-medium"
                        >
                          {item.title}
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </div>
            )}
          </For>
        </nav>
      </aside>
      <div class="flex min-w-0 flex-col">
        <header class="flex flex-wrap items-center justify-end gap-3 border-b border-border px-6 py-3">
          <SegmentedControl
            aria-label="Direction"
            value={dir()}
            onValueChange={(value) => chooseDir(value === "rtl" ? "rtl" : "ltr")}
          >
            <SegmentedControlItem value="ltr" class="min-h-8 min-w-12">
              LTR
            </SegmentedControlItem>
            <SegmentedControlItem value="rtl" class="min-h-8 min-w-12">
              RTL
            </SegmentedControlItem>
          </SegmentedControl>
          <ThemeToggle />
        </header>
        <main class="grid content-start gap-6 p-6">
          <Show when={entry()} fallback={<h1 class="text-2xl font-semibold">No story here</h1>}>
            {(found) => (
              <>
                <hgroup class="grid gap-1">
                  <p class="text-sm text-muted-fg">{found().group}</p>
                  <h1 class="text-2xl font-semibold">{found().title}</h1>
                </hgroup>
                <Errored
                  fallback={(error) => (
                    <p role="alert" data-story-error class="text-destructive">
                      This story failed to render: {String(error())}
                    </p>
                  )}
                >
                  <Dynamic component={found().view} />
                </Errored>
              </>
            )}
          </Show>
        </main>
      </div>
    </div>
  )
}
