import { execFileSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs"

const GENERATED = ["BETTER_AUTH_SECRET", "POSTGRES_PASSWORD", "POSTGRES_APP_PASSWORD"]

const step = (label: string) => console.log(`\n▸ ${label}`)

const run = (command: string, args: ReadonlyArray<string>) =>
  execFileSync(command, args, { stdio: "inherit" })

step(".env")
if (existsSync(".env")) {
  console.log("  kept the existing .env")
} else {
  copyFileSync(".env.example", ".env")
  console.log("  created .env from .env.example")
}

const env = readFileSync(".env", "utf8")
const filled = GENERATED.filter((key) => new RegExp(`^${key}=\\s*$`, "m").test(env))
writeFileSync(
  ".env",
  filled.reduce(
    (text, key) =>
      text.replace(new RegExp(`^${key}=\\s*$`, "m"), `${key}=${randomBytes(32).toString("hex")}`),
    env,
  ),
)
console.log(filled.length > 0 ? `  generated ${filled.join(", ")}` : "  secrets already set")

step("Postgres")
try {
  run("docker", ["compose", "-f", "docker-compose.dev.yml", "up", "-d", "--wait", "db"])
} catch {
  console.error("\n  Could not start Postgres. Is Docker running? Then run pnpm bootstrap again.")
  process.exit(1)
}

step("Migrations")
run("pnpm", ["db:migrate"])

console.log("\nReady. Run pnpm dev, then open http://localhost:5173")
