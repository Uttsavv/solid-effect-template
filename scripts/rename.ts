import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { parseArgs } from "node:util"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    scope: { type: "string" },
    "dry-run": { type: "boolean", default: false },
  },
})

const name = positionals[0]
const NAME = /^[a-z0-9][a-z0-9-]*$/
const SCOPE = /^[a-z0-9][a-z0-9-]*$/

if (!name || !NAME.test(name)) {
  console.error("Usage: pnpm rename <project-name> [--scope <npm-scope>] [--dry-run]")
  console.error("  project-name and scope use lowercase letters, digits and dashes.")
  process.exit(1)
}
if (values.scope !== undefined && !SCOPE.test(values.scope)) {
  console.error(`Invalid scope "${values.scope}": use lowercase letters, digits and dashes.`)
  process.exit(1)
}

const SKIP = [/^pnpm-lock\.yaml$/, /(^|\/)CHANGELOG\.md$/, /^\.changeset\/[^/]+\.md$/]
const TEXT = /\.(ts|tsx|js|mjs|json|jsonc|ya?ml|md|css|html|Dockerfile)$|Dockerfile$|Caddyfile$/

const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" })
  .split("\n")
  .filter((file) => file && existsSync(file) && TEXT.test(file) && !SKIP.some((r) => r.test(file)))

const rewrites: Array<{ file: string; apply: (source: string) => string }> = [
  {
    file: "package.json",
    apply: (s) => s.replace(/("name":\s*")solid-effect-template(")/, `$1${name}$2`),
  },
  {
    file: "docker-compose.yml",
    apply: (s) => s.replace(/^name: solid-effect-app$/m, `name: ${name}`),
  },
  {
    file: "docker-compose.dev.yml",
    apply: (s) => s.replace(/^name: solid-effect-dev$/m, `name: ${name}-dev`),
  },
]

const changed = new Map<string, string>()
const read = (file: string) => changed.get(file) ?? readFileSync(file, "utf8")

for (const { file, apply } of rewrites) {
  const next = apply(read(file))
  if (next !== read(file)) changed.set(file, next)
}

if (values.scope && values.scope !== "app") {
  const scope = values.scope
  for (const file of tracked) {
    const source = read(file)
    const next = source.replace(/@app\/(?=[a-z])/g, `@${scope}/`)
    if (next !== source) changed.set(file, next)
  }
}

for (const [file, source] of changed) {
  if (!values["dry-run"]) writeFileSync(file, source)
  console.log(`${values["dry-run"] ? "would update" : "updated"} ${file}`)
}

if (changed.size === 0) console.log("Nothing to rename.")
else if (!values["dry-run"]) {
  console.log("\nNext: pnpm install && pnpm typecheck && pnpm lint")
}
