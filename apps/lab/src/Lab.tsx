import { Button, Input, ThemeToggle } from "@app/ui"
import { Dynamic } from "@solidjs/web"
import { SegmentedControl, SegmentedControlItem } from "@ui-sdk/solid/segmented-control"
import { Toggle } from "@ui-sdk/solid/toggle"
import { createMemo, createSignal, Errored, For, onSettled, Show } from "solid-js"
import { Annotator, NotesPanel } from "./annotate/Annotator.tsx"
import { loadNotes, notes } from "./annotate/notes.ts"
import { type Entry, entries, sections } from "./catalog.ts"

const idFromHash = () => location.hash.replace(/^#\/?/, "") || (entries[0]?.id ?? "")

const WIDTHS = { fill: undefined, tablet: 768, phone: 390 } as const
type Width = keyof typeof WIDTHS
type Ground = "plain" | "grid"
type Canvas = { width: Width; ground: Ground }

const CANVAS_KEY = "lab:canvas"
const isWidth = (value: unknown): value is Width => typeof value === "string" && value in WIDTHS
const isGround = (value: unknown): value is Ground => value === "plain" || value === "grid"

const item = "min-h-8 px-2.5 text-[13px]"

export function Lab() {
  const [current, setCurrent] = createSignal(idFromHash())
  const [filter, setFilter] = createSignal("")
  const [dir, setDir] = createSignal<"ltr" | "rtl">("ltr")
  const [canvas, setCanvas] = createSignal<Canvas>({ width: "fill", ground: "plain" })
  const [annotating, setAnnotating] = createSignal(false)
  const [menuOpen, setMenuOpen] = createSignal(false)
  let search: HTMLInputElement | undefined

  onSettled(() => {
    loadNotes()
    try {
      const stored = JSON.parse(localStorage.getItem(CANVAS_KEY) ?? "{}")
      setCanvas({
        width: isWidth(stored.width) ? stored.width : "fill",
        ground: isGround(stored.ground) ? stored.ground : "plain",
      })
    } catch {
      localStorage.removeItem(CANVAS_KEY)
    }
    const sync = () => setCurrent(idFromHash())
    const slash = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target?.closest("input, textarea, select, [contenteditable]")
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault()
        search?.focus()
      }
    }
    window.addEventListener("hashchange", sync)
    window.addEventListener("keydown", slash)
    return () => {
      window.removeEventListener("hashchange", sync)
      window.removeEventListener("keydown", slash)
    }
  })

  const visible = createMemo(() => {
    const query = filter().trim().toLowerCase()
    const list = query
      ? entries.filter((e) =>
          `${e.section} ${e.group ?? ""} ${e.title}`.toLowerCase().includes(query),
        )
      : entries
    return sections(list)
  })

  const entry = createMemo<Entry | undefined>(() => entries.find((e) => e.id === current()))

  const chooseDir = (next: "ltr" | "rtl") => {
    setDir(next)
    document.documentElement.dir = next
  }

  const updateCanvas = (patch: Partial<Canvas>) => {
    const next = { ...canvas(), ...patch }
    setCanvas(next)
    localStorage.setItem(CANVAS_KEY, JSON.stringify(next))
  }

  const maxWidth = () => {
    const px = WIDTHS[canvas().width]
    return px ? `${px}px` : undefined
  }

  return (
    <div
      class="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr_auto] md:grid-rows-none md:grid-cols-[15rem_minmax(0,1fr)] lg:data-[notes]:grid-cols-[15rem_minmax(0,1fr)_20rem]"
      data-notes={annotating() ? "" : undefined}
    >
      <aside
        data-lab-chrome
        class="grid content-start gap-3 border-b border-border bg-card pb-3 md:sticky md:top-0 md:h-dvh md:grid-rows-[auto_auto_1fr] md:overflow-hidden md:border-e md:border-b-0 md:pb-0"
      >
        <div class="flex items-baseline justify-between px-4 pt-4">
          <a
            href="#/"
            class="text-[15px] font-semibold tracking-tight text-foreground no-underline"
          >
            Lab
          </a>
          <span class="text-xs text-muted-foreground tabular-nums max-md:hidden">
            {entries.length} pages
          </span>
          <Button
            variant="outline"
            size="sm"
            class="md:hidden"
            aria-expanded={menuOpen() ? "true" : "false"}
            aria-controls="lab-pages"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen() ? "Hide pages" : "Pages"}
          </Button>
        </div>
        <div
          class="relative px-3 max-md:hidden max-md:data-[open]:block"
          data-open={menuOpen() ? "" : undefined}
        >
          <Input
            ref={(el: HTMLInputElement) => (search = el)}
            type="search"
            aria-label="Filter pages"
            aria-keyshortcuts="/"
            placeholder="Filter pages"
            class="w-full pe-8"
            value={filter()}
            onValueChange={(value) => setFilter(value)}
          />
          <span
            aria-hidden="true"
            class="pointer-events-none absolute end-5 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 font-mono text-[11px] text-muted-foreground"
          >
            /
          </span>
        </div>
        <nav
          id="lab-pages"
          aria-label="Pages"
          data-open={menuOpen() ? "" : undefined}
          class="grid content-start gap-5 overflow-y-auto px-3 pb-6 max-md:hidden max-md:max-h-[60dvh] max-md:data-[open]:grid"
        >
          <For
            each={visible()}
            fallback={
              <div class="grid justify-items-start gap-2 px-2 py-4 text-sm text-muted-foreground">
                <p>No pages match “{filter().trim()}”.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilter("")
                    search?.focus()
                  }}
                >
                  Clear filter
                </Button>
              </div>
            }
          >
            {(section) => (
              <section class="grid gap-2" aria-labelledby={`section-${section.name}`}>
                <h2
                  id={`section-${section.name}`}
                  class="px-2 text-[13px] font-semibold text-foreground"
                >
                  {section.name}
                </h2>
                <For each={section.groups}>
                  {(group) => (
                    <div class="grid gap-0.5">
                      <Show when={group.name}>
                        <h3 class="px-2 pt-1 text-xs text-muted-foreground">{group.name}</h3>
                      </Show>
                      <ul class="grid gap-px">
                        <For each={group.entries}>
                          {(story) => (
                            <li>
                              <a
                                href={`#/${story.id}`}
                                onClick={() => setMenuOpen(false)}
                                aria-current={story.id === current() ? "page" : undefined}
                                class="flex min-h-8 items-center justify-between rounded-md px-2 text-[13px] text-foreground no-underline transition-colors hover:bg-muted aria-[current=page]:bg-muted aria-[current=page]:font-medium"
                              >
                                {story.title}
                                <Show when={notes().some((n) => n.story === story.id)}>
                                  <span
                                    aria-hidden="true"
                                    class="size-1.5 shrink-0 rounded-full bg-primary"
                                  />
                                </Show>
                              </a>
                            </li>
                          )}
                        </For>
                      </ul>
                    </div>
                  )}
                </For>
              </section>
            )}
          </For>
        </nav>
      </aside>

      <div class="flex min-w-0 flex-col">
        <header
          data-lab-chrome
          class="sticky top-0 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-background/85 px-4 py-2.5 backdrop-blur md:px-6"
        >
          <SegmentedControl
            aria-label="Canvas width"
            value={canvas().width}
            onValueChange={(value) => isWidth(value) && updateCanvas({ width: value })}
          >
            <SegmentedControlItem value="fill" class={item}>
              Fill
            </SegmentedControlItem>
            <SegmentedControlItem value="tablet" class={item}>
              Tablet
            </SegmentedControlItem>
            <SegmentedControlItem value="phone" class={item}>
              Phone
            </SegmentedControlItem>
          </SegmentedControl>
          <SegmentedControl
            aria-label="Canvas background"
            value={canvas().ground}
            onValueChange={(value) => isGround(value) && updateCanvas({ ground: value })}
          >
            <SegmentedControlItem value="plain" class={item}>
              Plain
            </SegmentedControlItem>
            <SegmentedControlItem value="grid" class={item}>
              Grid
            </SegmentedControlItem>
          </SegmentedControl>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2 lg:ms-auto">
            <Toggle
              class={`${item} gap-2`}
              pressed={annotating()}
              onPressedChange={(pressed: boolean) => setAnnotating(pressed)}
            >
              Annotate
              <Show when={notes().length > 0}>
                <span class="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground tabular-nums">
                  {notes().length}
                </span>
              </Show>
            </Toggle>
            <SegmentedControl
              aria-label="Direction"
              value={dir()}
              onValueChange={(value) => chooseDir(value === "rtl" ? "rtl" : "ltr")}
            >
              <SegmentedControlItem value="ltr" class={item}>
                LTR
              </SegmentedControlItem>
              <SegmentedControlItem value="rtl" class={item}>
                RTL
              </SegmentedControlItem>
            </SegmentedControl>
            <ThemeToggle />
          </div>
        </header>

        <main
          data-lab-canvas
          data-ground={canvas().ground}
          data-full={entry()?.layout === "full" ? "" : undefined}
          class="flex-1 px-4 py-6 data-[full]:p-0 md:px-6 md:py-8 md:data-[full]:p-0 data-[ground=grid]:bg-[radial-gradient(var(--border)_1px,transparent_1px)] data-[ground=grid]:[background-size:16px_16px]"
        >
          <div
            class="mx-auto grid h-full content-start gap-8 transition-[max-width] duration-200 ease-out"
            style={{
              "max-width": entry()?.layout === "full" ? "none" : (maxWidth() ?? "72rem"),
            }}
          >
            <Show
              when={entry()}
              fallback={<h1 class="text-2xl font-semibold tracking-tight">No page here</h1>}
            >
              {(found) => (
                <>
                  <Show when={found().layout !== "full"}>
                    <header class="grid gap-2">
                      <p class="text-sm text-muted-foreground">
                        {found().section}
                        <Show when={found().group}>
                          {(group) => (
                            <>
                              <span aria-hidden="true"> / </span>
                              {group()}
                            </>
                          )}
                        </Show>
                      </p>
                      <h1 class="text-3xl font-semibold tracking-tight">{found().title}</h1>
                      <Show when={found().summary}>
                        {(summary) => (
                          <p class="max-w-prose text-base text-muted-foreground">{summary()}</p>
                        )}
                      </Show>
                      <p class="font-mono text-xs text-muted-foreground">{found().source}</p>
                    </header>
                  </Show>
                  <Errored
                    fallback={(error) => (
                      <p
                        role="alert"
                        data-story-error
                        class="rounded-lg border border-destructive/40 p-4 text-sm text-destructive"
                      >
                        This page failed to render: {String(error())}
                      </p>
                    )}
                  >
                    <Dynamic component={found().view} />
                  </Errored>
                </>
              )}
            </Show>
          </div>
        </main>
      </div>

      <Show when={annotating()}>
        <NotesPanel entry={entry()} />
      </Show>
      <Annotator active={annotating()} entry={entry()} onExit={() => setAnnotating(false)} />
    </div>
  )
}
