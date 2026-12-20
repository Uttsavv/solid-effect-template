import { execFileSync } from "node:child_process"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { generate, palette, paletteCss, ramps, usedSteps } from "../packages/ui/src/palette.ts"

const TOKENS = "packages/ui/src/tokens.css"
const PALETTE = "packages/ui/src/palette.css"
const SCOPES = ["apps/web/src/", "apps/lab/src/", "packages/ui/src/"]
const SOURCE = /\.(ts|tsx|css)$/
const OWNERS = new Set([TOKENS, PALETTE, "packages/ui/src/palette.ts"])
const MEASURES = new Set(["apps/lab/src/foundations/read.ts"])

const TAILWIND_PALETTE =
  "black|white|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const COLOR_UTILITY =
  "bg|text|border|border-[xytrblse]|ring|ring-offset|outline|fill|stroke|from|via|to|shadow|inset-shadow|drop-shadow|text-shadow|decoration|divide|accent|caret|placeholder"

const RULES: ReadonlyArray<{ pattern: RegExp; message: string }> = [
  {
    pattern: /(?<![\w&/-])#[0-9a-fA-F]{3,8}(?![\w-])/,
    message: "hex colour; use a semantic token",
  },
  {
    pattern: /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/,
    message: "colour function; use a semantic token",
  },
  {
    pattern: new RegExp(
      `(?<![\\w-])(?:[\\w-]+:)*(?:${COLOR_UTILITY})-(?:${TAILWIND_PALETTE})(?:-\\d+)?(?:\\/\\d+)?(?![\\w-])`,
    ),
    message: "Tailwind palette colour; use a semantic utility such as bg-muted",
  },
  {
    pattern: new RegExp(`--(?:${ramps.join("|")})-\\d+(?![\\w-])`),
    message: "primitive ramp step; only tokens.css may use primitives",
  },
  {
    pattern:
      /(?<![\w-])(?:group-|peer-)?hover:(?:opacity-100|visible|block|flex|inline-flex|grid|inline|inline-block)(?![\w-])/,
    message: "revealed on hover only; add the same reveal for focus-visible or focus-within",
  },
]

const reveals = (line: string) => /focus(?:-visible|-within)?:/.test(line)

const files = () =>
  execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  })
    .split("\n")
    .filter(
      (f) =>
        SOURCE.test(f) &&
        SCOPES.some((scope) => f.startsWith(scope)) &&
        !OWNERS.has(f) &&
        !MEASURES.has(f) &&
        existsSync(f),
    )

type Finding = { file: string; line: number; message: string; text: string }

const scanComponents = (): Finding[] =>
  files().flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((text, index) =>
        RULES.filter(
          (rule) =>
            rule.pattern.test(text) && !(rule.message.startsWith("revealed") && reveals(text)),
        ).map((rule) => ({ file, line: index + 1, message: rule.message, text: text.trim() })),
      ),
  )

const declarations = (css: string) =>
  [...css.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => ({
    name: m[1]!,
    value: m[2]!.replace(/\s+/g, " ").trim(),
    line: css.slice(0, m.index).split("\n").length,
  }))

const scanTokens = (css: string): Finding[] => {
  const findings: Finding[] = []
  for (const { name, value, line } of declarations(css)) {
    const literal = value
      .replace(/var\(--[\w-]+\)/g, "")
      .match(/#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/)
    if (literal)
      findings.push({
        file: TOKENS,
        line,
        message: `${name} holds a raw colour; point it at a primitive ramp step`,
        text: value,
      })
  }
  for (const { ramp, step } of usedSteps(css).unknown)
    findings.push({
      file: TOKENS,
      line: 0,
      message: `--${ramp}-${step} is not a step on the ramp; add it to lightness in palette.ts`,
      text: "",
    })
  return findings
}

const expected = () => paletteCss(generate(palette, usedSteps(readFileSync(TOKENS, "utf8")).used))

const report = (findings: Finding[]) => {
  for (const f of findings) console.error(`${f.file}:${f.line}  ${f.message}\n    ${f.text}`)
}

const check = () => {
  const findings = [...scanTokens(readFileSync(TOKENS, "utf8")), ...scanComponents()]
  const stale = !existsSync(PALETTE) || readFileSync(PALETTE, "utf8") !== expected()
  report(findings)
  if (stale) console.error(`${PALETTE} is out of date. Run pnpm palette.`)
  if (findings.length > 0 || stale) {
    console.error(
      "\nComponents use semantic tokens only. See docs/design-system.md, section Colour rules.",
    )
    process.exit(1)
  }
  console.log("Colours: palette is current and components use semantic tokens only.")
}

const write = () => {
  writeFileSync(PALETTE, expected())
  console.log(`Wrote ${PALETTE}.`)
}

const command = process.argv[2]
if (command === "write") write()
else if (command === "check") check()
else {
  console.error("Usage: colors.ts write|check")
  process.exit(2)
}
