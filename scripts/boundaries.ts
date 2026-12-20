import { execFileSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, normalize } from "node:path"
import { parseSync } from "oxc-parser"

const SOURCE = /^apps\/[^/]+\/src\/.+\.(ts|tsx)$/
const FEATURE = /^(apps\/[^/]+\/src)\/features\/([^/]+)\/(.+)$/
const PUBLIC_ENTRY = /^index\.tsx?$/

type Violation = { file: string; specifier: string; rule: string }

const layerOf = (path: string) => /^apps\/[^/]+\/src\/([^/]+)\//.exec(path)?.[1]

const SHARED_LAYERS = new Set(["lib", "ui", "i18n"])

const sourceFiles = () =>
  execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter((file) => SOURCE.test(file) && existsSync(file))

const specifiersIn = (file: string) => {
  const source = readFileSync(file, "utf8")
  const { module } = parseSync(file, source)
  return [
    ...module.staticImports.map((i) => i.moduleRequest.value),
    ...module.staticExports.flatMap((e) => e.entries.flatMap((x) => x.moduleRequest?.value ?? [])),
    ...module.dynamicImports.map((d) =>
      source.slice(d.moduleRequest.start, d.moduleRequest.end).replace(/^["'`]|["'`]$/g, ""),
    ),
  ].filter((s) => s.startsWith("."))
}

const check = (file: string, specifier: string): string | undefined => {
  const target = normalize(join(dirname(file), specifier))
  const from = FEATURE.exec(file)
  const to = FEATURE.exec(target)
  if (to && (!from || from[2] !== to[2]) && !PUBLIC_ENTRY.test(to[3] ?? "")) {
    return `reach into feature "${to[2]}" only through features/${to[2]}/index.ts`
  }
  const fromLayer = layerOf(file)
  const toLayer = layerOf(target)
  if (toLayer === "routes" && fromLayer !== "routes" && !file.endsWith("/src/router.ts")) {
    return "only the router imports routes"
  }
  if (fromLayer && SHARED_LAYERS.has(fromLayer) && toLayer === "features") {
    return `${fromLayer}/ is shared code and must not depend on features`
  }
  return undefined
}

const violations: Violation[] = sourceFiles().flatMap((file) =>
  specifiersIn(file).flatMap((specifier) => {
    const rule = check(file, specifier)
    return rule ? [{ file, specifier, rule }] : []
  }),
)

for (const v of violations) console.error(`${v.file}: "${v.specifier}" ${v.rule}`)
if (violations.length > 0) {
  console.error(
    `\n${violations.length} boundary violation(s). See docs/adr/0012-feature-folders.md`,
  )
  process.exit(1)
}
console.log("Boundary check passed.")
