import { Button } from "@ui-sdk/solid/button"
import { Textarea } from "@ui-sdk/solid/textarea"
import { createEffect, createMemo, createSignal, For, onSettled, Show } from "solid-js"
import type { Entry } from "../catalog.ts"
import {
  addNote,
  clearNotes,
  describe,
  notes,
  removeNote,
  resolve,
  selectorOf,
  toMarkdown,
} from "./notes.ts"

type Draft = { selector: string; target: string; rect: DOMRect }

const UI = "[data-lab-annotator], [data-lab-chrome]"

const [tick, setTick] = createSignal(0)
const bump = () => setTick((n) => n + 1)
const [selected, setSelected] = createSignal<string>()

const rectOf = (selector: string) => {
  tick()
  return resolve(selector)?.getBoundingClientRect()
}

const box = (rect: DOMRect) => ({
  top: `${rect.top}px`,
  left: `${rect.left}px`,
  width: `${rect.width}px`,
  height: `${rect.height}px`,
})

function Composer(props: { draft: Draft; onDone: () => void; entry: Entry }) {
  const [text, setText] = createSignal("")
  let field: HTMLTextAreaElement | undefined

  onSettled(() => field?.focus())

  const position = createMemo(() => {
    const r = props.draft.rect
    const top = r.bottom + 220 > innerHeight ? Math.max(8, r.top - 212) : r.bottom + 8
    const left = Math.min(Math.max(8, r.left), innerWidth - 328)
    return { top: `${top}px`, left: `${left}px` }
  })

  const submit = (event: SubmitEvent) => {
    event.preventDefault()
    const note = text().trim()
    if (!note) return
    addNote({
      story: props.entry.id,
      source: props.entry.source,
      title: `${props.entry.group} / ${props.entry.title}`,
      selector: props.draft.selector,
      target: props.draft.target,
      note,
    })
    props.onDone()
  }

  return (
    <form
      role="dialog"
      aria-label="Add a note"
      data-lab-annotator
      class="fixed z-[60] grid w-80 gap-3 rounded-xl border border-border bg-card p-3 shadow-[0_1px_2px_rgb(0_0_0/0.06),0_12px_32px_-8px_rgb(0_0_0/0.22)]"
      style={position()}
      onSubmit={submit}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation()
          props.onDone()
        }
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          event.currentTarget.requestSubmit()
        }
      }}
    >
      <p class="truncate font-mono text-xs text-muted-foreground">{props.draft.target}</p>
      <Textarea
        ref={(el: HTMLTextAreaElement) => (field = el)}
        aria-label="Note"
        rows={3}
        placeholder="What should change here?"
        value={text()}
        onValueChange={(value: string) => setText(value)}
      />
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs text-muted-foreground">⌘ Enter to add</span>
        <div class="flex gap-2">
          <Button type="button" onClick={() => props.onDone()}>
            Cancel
          </Button>
          <Button type="submit" data-variant="solid" disabled={!text().trim()}>
            Add note
          </Button>
        </div>
      </div>
    </form>
  )
}

export function Annotator(props: {
  active: boolean
  entry: Entry | undefined
  onExit: () => void
}) {
  const [hovered, setHovered] = createSignal<Element>()
  const [draft, setDraft] = createSignal<Draft>()

  onSettled(() => {
    const onMove = () => bump()
    window.addEventListener("scroll", onMove, true)
    window.addEventListener("resize", onMove)
    return () => {
      window.removeEventListener("scroll", onMove, true)
      window.removeEventListener("resize", onMove)
    }
  })

  createEffect(
    () => props.active,
    (active) => {
      if (!active) return
      const pick = (event: Event) => {
        const el = event.target
        return el instanceof Element && !el.closest(UI) ? el : undefined
      }
      const over = (event: PointerEvent) => setHovered(pick(event))
      const block = (event: Event) => {
        if (!pick(event)) return
        event.preventDefault()
        event.stopPropagation()
      }
      const click = (event: MouseEvent) => {
        const el = pick(event)
        if (!el) return
        event.preventDefault()
        event.stopPropagation()
        setDraft({
          selector: selectorOf(el),
          target: describe(el),
          rect: el.getBoundingClientRect(),
        })
        setHovered(undefined)
      }
      const key = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !draft()) props.onExit()
      }
      document.addEventListener("pointerover", over, true)
      document.addEventListener("pointerdown", block, true)
      document.addEventListener("mousedown", block, true)
      document.addEventListener("click", click, true)
      document.addEventListener("keydown", key)
      document.documentElement.dataset.annotating = ""
      return () => {
        document.removeEventListener("pointerover", over, true)
        document.removeEventListener("pointerdown", block, true)
        document.removeEventListener("mousedown", block, true)
        document.removeEventListener("click", click, true)
        document.removeEventListener("keydown", key)
        delete document.documentElement.dataset.annotating
        setHovered(undefined)
        setDraft(undefined)
      }
    },
  )

  const hoverRect = createMemo(() => {
    tick()
    return hovered()?.getBoundingClientRect()
  })

  const pins = createMemo(() =>
    notes()
      .filter((n) => n.story === props.entry?.id)
      .map((n, index) => ({ ...n, index, rect: rectOf(n.selector) })),
  )

  const selectedRect = createMemo(() => {
    const id = selected()
    const note = notes().find((n) => n.id === id)
    return note && note.story === props.entry?.id ? rectOf(note.selector) : undefined
  })

  return (
    <div data-lab-annotator>
      <Show when={props.active && !draft() && hoverRect()}>
        {(rect) => (
          <div
            aria-hidden="true"
            class="pointer-events-none fixed z-50 rounded-sm outline-2 outline-primary outline-dashed"
            style={box(rect())}
          >
            <span class="absolute -top-6 start-0 max-w-72 truncate rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[11px] text-background">
              {describe(hovered()!)}
            </span>
          </div>
        )}
      </Show>
      <Show when={selectedRect()}>
        {(rect) => (
          <div
            aria-hidden="true"
            class="pointer-events-none fixed z-40 rounded-sm bg-primary/10 outline-2 outline-primary"
            style={box(rect())}
          />
        )}
      </Show>
      <For each={pins()} keyed={(pin) => pin.id}>
        {(pin) => (
          <Show when={pin().rect}>
            {(rect) => (
              <button
                type="button"
                aria-label={`Note ${pin().index + 1}: ${pin().note}`}
                aria-pressed={selected() === pin().id ? "true" : "false"}
                class="fixed z-50 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-sm ring-2 ring-background tabular-nums"
                style={{ top: `${rect().top}px`, left: `${rect().right}px` }}
                onClick={() => {
                  const id = pin().id
                  setSelected((current) => (current === id ? undefined : id))
                }}
              >
                {pin().index + 1}
              </button>
            )}
          </Show>
        )}
      </For>
      <Show when={props.entry && draft()}>
        {(d) => <Composer draft={d()} entry={props.entry!} onDone={() => setDraft(undefined)} />}
      </Show>
    </div>
  )
}

export function NotesPanel(props: { entry: Entry | undefined }) {
  const [copied, setCopied] = createSignal<"idle" | "copied" | "failed">("idle")
  const here = createMemo(() => notes().filter((n) => n.story === props.entry?.id))
  const elsewhere = createMemo(() => notes().length - here().length)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toMarkdown(notes()))
      setCopied("copied")
    } catch {
      setCopied("failed")
    }
    setTimeout(() => setCopied("idle"), 2000)
  }

  return (
    <aside
      aria-labelledby="notes-heading"
      data-lab-annotator
      class="grid grid-rows-[auto_1fr_auto] border-t border-border bg-card max-lg:max-h-[50dvh] lg:sticky lg:top-0 lg:h-dvh lg:border-s lg:border-t-0"
    >
      <header class="grid gap-1 border-b border-border px-4 py-3">
        <h2 id="notes-heading" class="text-sm font-semibold">
          Notes
          <span class="ms-1.5 font-normal text-muted-foreground tabular-nums">{here().length}</span>
        </h2>
        <p class="text-xs text-muted-foreground">
          Click anything on the page to leave a note. Press Esc to stop.
        </p>
      </header>
      <ol class="grid content-start gap-1 overflow-y-auto p-2">
        <For
          each={here()}
          fallback={
            <li class="px-2 py-6 text-center text-sm text-muted-foreground">
              No notes on this story yet.
            </li>
          }
        >
          {(note, index) => (
            <li
              class="group grid gap-1 rounded-lg px-2.5 py-2 hover:bg-muted data-[selected]:bg-muted"
              data-selected={selected() === note.id ? "" : undefined}
            >
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  class="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground tabular-nums"
                  aria-label={`Show note ${index() + 1} on the page`}
                  onClick={() => setSelected((id) => (id === note.id ? undefined : note.id))}
                >
                  {index() + 1}
                </button>
                <code class="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                  {note.target}
                </code>
                <button
                  type="button"
                  aria-label={`Remove note ${index() + 1}`}
                  class="rounded-md px-1.5 text-sm text-muted-foreground hover:bg-background hover:text-foreground"
                  onClick={() => removeNote(note.id)}
                >
                  ✕
                </button>
              </div>
              <p class="ps-7 text-sm whitespace-pre-wrap">{note.note}</p>
            </li>
          )}
        </For>
      </ol>
      <footer class="grid gap-2 border-t border-border p-3">
        <Show when={elsewhere() > 0}>
          <p class="text-xs text-muted-foreground">
            {elsewhere()} more {elsewhere() === 1 ? "note" : "notes"} on other stories, included in
            the copy.
          </p>
        </Show>
        <div class="flex gap-2">
          <Button
            data-variant="solid"
            class="flex-1"
            disabled={notes().length === 0}
            onClick={() => void copy()}
          >
            {copied() === "copied"
              ? "Copied as Markdown"
              : copied() === "failed"
                ? "Copy failed"
                : "Copy for agent"}
          </Button>
          <Button
            disabled={here().length === 0}
            onClick={() => props.entry && clearNotes(props.entry.id)}
          >
            Clear
          </Button>
        </div>
      </footer>
    </aside>
  )
}
