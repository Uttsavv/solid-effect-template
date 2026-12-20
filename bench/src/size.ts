import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"

type ManifestChunk = { file: string; isEntry?: boolean; imports?: Array<string> }

const budgetsKb = { initialJs: 130, totalJs: 260, totalCss: 25 }
const client = fileURLToPath(new URL("../../apps/web/dist/client", import.meta.url))
const assets = join(client, "assets")

const gz = (file: string) => gzipSync(readFileSync(file)).length / 1024
const files = readdirSync(assets).filter((f) => statSync(join(assets, f)).isFile())
const sum = (ext: string) =>
  files.filter((f) => f.endsWith(ext)).reduce((total, f) => total + gz(join(assets, f)), 0)

const manifest: Record<string, ManifestChunk> = JSON.parse(
  readFileSync(join(client, ".vite", "manifest.json"), "utf8"),
)
const closure = (key: string, seen = new Set<string>()): Set<string> => {
  if (seen.has(key)) return seen
  seen.add(key)
  for (const next of manifest[key]?.imports ?? []) closure(next, seen)
  return seen
}
const initial = new Set(
  Object.entries(manifest)
    .filter(([, chunk]) => chunk.isEntry)
    .flatMap(([key]) => [...closure(key)]),
)
const initialJs = [...initial].reduce(
  (total, key) => total + gz(join(client, manifest[key]?.file ?? "")),
  0,
)

const totals = { initialJs, totalJs: sum(".js"), totalCss: sum(".css") }
console.table(
  Object.entries(totals).map(([name, kb]) => ({
    name,
    "gzip kB": kb.toFixed(1),
    "budget kB": budgetsKb[name as keyof typeof budgetsKb],
  })),
)

const over = Object.entries(totals).filter(
  ([name, kb]) => kb > budgetsKb[name as keyof typeof budgetsKb],
)
if (over.length > 0) {
  console.error(`Over budget: ${over.map(([n]) => n).join(", ")}`)
  process.exit(1)
}
