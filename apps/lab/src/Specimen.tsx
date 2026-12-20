import type { JSX } from "@solidjs/web"

export function Specimen(props: { label: string; children: JSX.Element; stack?: boolean }) {
  return (
    <section class="grid gap-2.5">
      <h2 class="text-sm font-medium text-foreground">{props.label}</h2>
      <div data-lab-stage class="rounded-xl border border-border bg-card p-6">
        <div class={props.stack ? "grid max-w-md gap-4" : "flex flex-wrap items-center gap-3"}>
          {props.children}
        </div>
      </div>
    </section>
  )
}
