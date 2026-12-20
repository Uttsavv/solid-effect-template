import { createSignal } from "solid-js"

export type Note = {
  id: string
  story: string
  source: string
  title: string
  selector: string
  target: string
  note: string
}

const STORAGE_KEY = "lab:notes"

const [notes, setNotes] = createSignal<ReadonlyArray<Note>>([])

const save = (next: ReadonlyArray<Note>) => {
  setNotes(next)
  if (next.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  else localStorage.removeItem(STORAGE_KEY)
}

export const loadNotes = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
    if (Array.isArray(stored)) setNotes(stored as Array<Note>)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
}

export { notes }

export const addNote = (note: Omit<Note, "id">) =>
  save([...notes(), { ...note, id: crypto.randomUUID() }])

export const removeNote = (id: string) => save(notes().filter((n) => n.id !== id))

export const clearNotes = (story: string) => save(notes().filter((n) => n.story !== story))

const LAB_ROOT = "[data-lab-canvas]"

const segment = (el: Element) => {
  const tag = el.tagName.toLowerCase()
  const slot = el.getAttribute("data-slot")
  const base = slot ? `${tag}[data-slot="${slot}"]` : tag
  const parent = el.parentElement
  if (!parent) return base
  const same = [...parent.children].filter((c) => c.tagName === el.tagName)
  return same.length > 1 ? `${base}:nth-of-type(${same.indexOf(el) + 1})` : base
}

export const selectorOf = (el: Element) => {
  const parts: Array<string> = []
  let node: Element | null = el
  while (node && node !== document.body) {
    if (node.matches(LAB_ROOT)) return [LAB_ROOT, ...parts].join(" > ")
    parts.unshift(segment(node))
    node = node.parentElement
  }
  return ["body", ...parts].join(" > ")
}

export const describe = (el: Element) => {
  const tag = el.tagName.toLowerCase()
  const role = el.getAttribute("role")
  const name = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim()
  const short = name.length > 40 ? `${name.slice(0, 39)}…` : name
  const kind = role ? `${tag}[role=${role}]` : tag
  return short ? `${kind} "${short}"` : kind
}

export const resolve = (selector: string) => {
  try {
    return document.querySelector(selector) ?? undefined
  } catch {
    return undefined
  }
}

export const toMarkdown = (list: ReadonlyArray<Note>) => {
  const stories = [...new Set(list.map((n) => n.story))]
  return stories
    .map((story) => {
      const items = list.filter((n) => n.story === story)
      const first = items[0]!
      const lines = items.map(
        (n, i) => `${i + 1}. **${n.target}**\n   Selector: \`${n.selector}\`\n   ${n.note}`,
      )
      return [`## ${first.title}`, `Source: \`${first.source}\``, "", ...lines].join("\n")
    })
    .join("\n\n")
}
