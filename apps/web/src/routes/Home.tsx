import { Title } from "@solidjs/meta"
import { createMemo } from "solid-js"
import { api } from "../lib/api.ts"

export default function Home() {
  const health = createMemo(() => api((client) => client.health()))

  return (
    <section class="flex flex-col gap-4">
      <Title>Solid 2 + Effect</Title>
      <h1 class="text-3xl font-semibold tracking-tight">Solid 2 + Effect</h1>
      <p class="text-muted-fg">
        Server-rendered with Solid 2, backed by a typed Effect API. This line was fetched on the
        server during render: API version <code class="font-mono">{health().version}</code>.
      </p>
      <div class="flex gap-3">
        <a
          href="/signup"
          class="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-fg"
        >
          Create an account
        </a>
        <a href="/login" class="rounded-md border border-border px-3 py-2 text-sm font-medium">
          Sign in
        </a>
      </div>
    </section>
  )
}
