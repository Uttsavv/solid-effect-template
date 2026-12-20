import type { Component } from "solid-js"

export type Story = {
  title: string
  view: Component
  group?: string
  order?: number
  summary?: string
  layout?: "full"
}

export type Entry = Story & { id: string; section: string; source: string }

const SECTIONS = [
  { folder: "theme", name: "Theme" },
  { folder: "foundations", name: "Foundations" },
  { folder: "components", name: "Components" },
  { folder: "patterns", name: "Patterns" },
]

const GROUP_ORDER = ["Inputs", "Actions", "Navigation", "Overlays", "Feedback", "Data display"]

const modules = import.meta.glob<{ default: Story }>(
  ["./theme/*.tsx", "./foundations/*.tsx", "./components/*.tsx", "./patterns/*.tsx"],
  { eager: true },
)

const rankOf = (list: ReadonlyArray<string>, value: string | undefined) => {
  const index = value === undefined ? -1 : list.indexOf(value)
  return index === -1 ? list.length : index
}

const sectionRank = (section: string) =>
  rankOf(
    SECTIONS.map((s) => s.name),
    section,
  )

export const entries: ReadonlyArray<Entry> = Object.entries(modules)
  .map(([path, module]) => {
    const [, folder = "", id = ""] = path.match(/^\.\/([^/]+)\/([^/]+)\.tsx$/) ?? []
    const section = SECTIONS.find((s) => s.folder === folder)?.name ?? folder
    return { ...module.default, id, section, source: path.replace(/^\.\//, "apps/lab/src/") }
  })
  .sort(
    (a, b) =>
      sectionRank(a.section) - sectionRank(b.section) ||
      rankOf(GROUP_ORDER, a.group) - rankOf(GROUP_ORDER, b.group) ||
      (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) ||
      a.title.localeCompare(b.title),
  )

export type Group = { name: string | undefined; entries: ReadonlyArray<Entry> }
export type Section = { name: string; groups: ReadonlyArray<Group> }

export const sections = (list: ReadonlyArray<Entry>): ReadonlyArray<Section> =>
  [...new Set(list.map((e) => e.section))].map((name) => {
    const inSection = list.filter((e) => e.section === name)
    return {
      name,
      groups: [...new Set(inSection.map((e) => e.group))].map((group) => ({
        name: group,
        entries: inSection.filter((e) => e.group === group),
      })),
    }
  })
