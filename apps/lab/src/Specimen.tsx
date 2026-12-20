import type { JSX } from "@solidjs/web"

export function Specimen(props: { label: string; children: JSX.Element; stack?: boolean }) {
  return (
    <section class="grid gap-3 rounded-lg border border-border bg-surface p-5">
      <h2 class="text-xs font-medium tracking-wide text-muted-fg uppercase">{props.label}</h2>
      <div class={props.stack ? "grid max-w-md gap-4" : "flex flex-wrap items-center gap-3"}>
        {props.children}
      </div>
    </section>
  )
}
