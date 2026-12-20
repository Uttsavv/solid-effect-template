import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { parseSync } from "oxc-parser"

const BASELINE = ".comment-baseline.json"
const SOURCE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/
const GENERATED = [/(^|\/)solid-env\.d\.ts$/, /(^|\/)drizzle\//]
const ALLOWED = [
  /^\s*biome-ignore/,
  /^\s*@ts-expect-error/,
  /^\/\s*<reference /,
  /^\s*[@#]__PURE__/,
  /^\s*@vitest-environment/,
]

type Found = { file: string; line: number; text: string; lines: number }
type Baseline = Record<string, number>

const trackedFiles = () =>
  execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter((f) => SOURCE.test(f) && !GENERATED.some((rule) => rule.test(f)) && existsSync(f))

const commentsIn = (file: string): Found[] => {
  const source = readFileSync(file, "utf8")
  const { comments } = parseSync(file, source)
  return comments
    .filter((c) => !ALLOWED.some((rule) => rule.test(c.value)))
    .map((c) => {
      const line = source.slice(0, c.start).split("\n").length
      const text = source.slice(c.start, c.end)
      return { file, line, text, lines: text.split("\n").length }
    })
}

const scan = () => trackedFiles().flatMap(commentsIn)

const countByFile = (found: Found[]) =>
  found.reduce<Baseline>((acc, c) => {
    acc[c.file] = (acc[c.file] ?? 0) + 1
    return acc
  }, {})

const readBaseline = (): Baseline =>
  existsSync(BASELINE) ? (JSON.parse(readFileSync(BASELINE, "utf8")) as Baseline) : {}

const writeBaseline = (baseline: Baseline) => {
  const sorted = Object.fromEntries(
    Object.entries(baseline)
      .filter(([, n]) => n > 0)
      .sort(),
  )
  writeFileSync(BASELINE, `${JSON.stringify(sorted, null, 2)}\n`)
}

const check = () => {
  const found = scan()
  const current = countByFile(found)
  const baseline = readBaseline()
  const regressions = Object.entries(current).filter(([file, n]) => n > (baseline[file] ?? 0))
  for (const [file, n] of regressions) {
    console.error(`${file}: ${n} comment(s), baseline allows ${baseline[file] ?? 0}`)
    for (const c of found.filter((f) => f.file === file))
      console.error(`  ${c.file}:${c.line}  ${c.text.split("\n")[0]}`)
  }
  const improved = Object.entries(baseline).some(([file, n]) => (current[file] ?? 0) < n)
  if (regressions.length > 0) {
    console.error(
      "\nComments are not allowed. Record decisions in docs/adr instead. See docs/adr/0002-no-code-comments.md.",
    )
    process.exit(1)
  }
  if (improved)
    console.log("Fewer comments than the baseline. Run `pnpm comments:ratchet` to lock it in.")
  console.log(
    `Comment check passed (${found.length} remaining, baseline ${Object.values(baseline).reduce((a, b) => a + b, 0)}).`,
  )
}

const ratchet = () => {
  const current = countByFile(scan())
  const baseline = readBaseline()
  const next: Baseline = {}
  for (const [file, n] of Object.entries(current)) next[file] = Math.min(n, baseline[file] ?? n)
  writeBaseline(next)
  console.log(
    `Baseline written: ${Object.values(next).reduce((a, b) => a + b, 0)} comment(s) allowed.`,
  )
}

const report = () => {
  const found = scan()
  for (const c of found) console.log(JSON.stringify(c))
  const lines = found.reduce((total, c) => total + c.lines, 0)
  console.error(
    `${found.length} comment(s) across ${Object.keys(countByFile(found)).length} file(s), about ${lines} line(s).`,
  )
}

const commands: Record<string, () => void> = { check, ratchet, report }
const command = commands[process.argv[2] ?? "check"]
if (!command) {
  console.error("Usage: comments.ts [check|ratchet|report]")
  process.exit(2)
}
command()
