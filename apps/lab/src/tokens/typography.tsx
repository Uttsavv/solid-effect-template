import { For } from "solid-js"
import type { Story } from "../catalog.ts"
import { Specimen } from "../Specimen.tsx"

const SIZES = ["text-xs", "text-sm", "text-base", "text-lg", "text-xl", "text-2xl", "text-3xl"]
const WEIGHTS = ["font-normal", "font-medium", "font-semibold", "font-bold"]
const SAMPLE = "The quick brown fox jumps over the lazy dog"

function Typography() {
  return (
    <div class="grid gap-6">
      <Specimen label="Families" stack>
        <p class="font-sans text-lg">
          <code class="me-3 font-mono text-xs text-muted-foreground">font-sans</code>
          {SAMPLE}
        </p>
        <p class="font-mono text-lg">
          <code class="me-3 font-mono text-xs text-muted-foreground">font-mono</code>
          {SAMPLE}
        </p>
      </Specimen>
      <Specimen label="Sizes" stack>
        <For each={SIZES}>
          {(size) => (
            <p class={size}>
              <code class="me-3 inline-block w-20 font-mono text-xs text-muted-foreground">
                {size}
              </code>
              {SAMPLE}
            </p>
          )}
        </For>
      </Specimen>
      <Specimen label="Weights" stack>
        <For each={WEIGHTS}>
          {(weight) => (
            <p class={weight}>
              <code class="me-3 inline-block w-28 font-mono text-xs font-normal text-muted-foreground">
                {weight}
              </code>
              {SAMPLE}
            </p>
          )}
        </For>
      </Specimen>
      <Specimen label="Text colours" stack>
        <p class="text-foreground">text-foreground: body copy</p>
        <p class="text-muted-foreground">text-muted-foreground: secondary copy</p>
        <p class="text-primary">text-primary: links and emphasis</p>
        <p class="text-destructive">text-destructive: errors</p>
      </Specimen>
    </div>
  )
}

export default { group: "Tokens", title: "Typography", view: Typography } satisfies Story
