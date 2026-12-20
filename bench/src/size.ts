import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"

const budgetsKb = { totalJs: 300, totalCss: 25 }
const dir = new URL("../../apps/web/dist/client/assets", import.meta.url).pathname

const files = readdirSync(dir).filter((f) => statSync(join(dir, f)).isFile())
const gz = (f: string) => gzipSync(readFileSync(join(dir, f))).length / 1024
const sum = (ext: string) =>
  files.filter((f) => f.endsWith(ext)).reduce((total, f) => total + gz(f), 0)

const totals = { totalJs: sum(".js"), totalCss: sum(".css") }
const rows = Object.entries(totals).map(([name, kb]) => ({
  name,
  "gzip kB": kb.toFixed(1),
  "budget kB": budgetsKb[name as keyof typeof budgetsKb],
}))
console.table(rows)

const over = Object.entries(totals).filter(
  ([name, kb]) => kb > budgetsKb[name as keyof typeof budgetsKb],
)
if (over.length > 0) {
  console.error(`Over budget: ${over.map(([n]) => n).join(", ")}`)
  process.exit(1)
}
