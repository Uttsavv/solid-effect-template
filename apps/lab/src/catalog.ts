import type { Component } from "solid-js"

export type Story = { group: string; title: string; view: Component }
export type Entry = Story & { id: string; source: string }

const GROUP_ORDER = ["Tokens", "App UI", "Actions", "Forms", "Overlays", "Feedback", "Display"]

const modules = import.meta.glob<{ default: Story }>(["./tokens/*.tsx", "./stories/*.tsx"], {
  eager: true,
})

const idOf = (path: string) => path.replace(/^.*\/([^/]+)\.tsx$/, "$1")

const rank = (group: string) => {
  const index = GROUP_ORDER.indexOf(group)
  return index === -1 ? GROUP_ORDER.length : index
}

export const entries: ReadonlyArray<Entry> = Object.entries(modules)
  .map(([path, module]) => ({
    ...module.default,
    id: idOf(path),
    source: path.replace(/^\.\//, "apps/lab/src/"),
  }))
  .sort((a, b) => rank(a.group) - rank(b.group) || a.title.localeCompare(b.title))

export const groups = (list: ReadonlyArray<Entry>) =>
  [...new Set(list.map((e) => e.group))].map((group) => ({
    group,
    entries: list.filter((e) => e.group === group),
  }))
