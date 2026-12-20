import type { JSX } from "@solidjs/web"
import { For, Show } from "solid-js"

export function DocSection(props: { title: string; lead?: string; children?: JSX.Element }) {
  return (
    <section class="grid gap-4">
      <div class="grid gap-1">
        <h2 class="text-xl font-semibold tracking-tight">{props.title}</h2>
        <Show when={props.lead}>
          <p class="max-w-prose text-sm text-muted-foreground">{props.lead}</p>
        </Show>
      </div>
      {props.children}
    </section>
  )
}

export function Guidance(props: { do: ReadonlyArray<string>; dont: ReadonlyArray<string> }) {
  return (
    <div class="grid gap-4 md:grid-cols-2">
      <div class="grid content-start gap-3 rounded-xl border border-border bg-card p-5">
        <h3 class="flex items-center gap-2 text-sm font-semibold">
          <span
            aria-hidden="true"
            class="grid size-5 place-items-center rounded-full bg-success/15 text-xs text-success"
          >
            ✓
          </span>
          Do
        </h3>
        <ul class="grid gap-2 text-sm">
          <For each={props.do}>{(item) => <li>{item}</li>}</For>
        </ul>
      </div>
      <div class="grid content-start gap-3 rounded-xl border border-border bg-card p-5">
        <h3 class="flex items-center gap-2 text-sm font-semibold">
          <span
            aria-hidden="true"
            class="grid size-5 place-items-center rounded-full bg-destructive/15 text-xs text-destructive"
          >
            ✕
          </span>
          Don't
        </h3>
        <ul class="grid gap-2 text-sm">
          <For each={props.dont}>{(item) => <li>{item}</li>}</For>
        </ul>
      </div>
    </div>
  )
}

export function TokenRow(props: { name: string; note: string; children: JSX.Element }) {
  return (
    <div class="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-4 border-b border-border py-3 last:border-b-0 md:grid-cols-[12rem_minmax(0,1fr)_minmax(0,16rem)]">
      <code class="font-mono text-xs">{props.name}</code>
      <div class="min-w-0">{props.children}</div>
      <p class="col-span-2 text-sm text-muted-foreground md:col-span-1">{props.note}</p>
    </div>
  )
}
