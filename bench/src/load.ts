import autocannon from "autocannon"

const api = process.env.API_URL ?? "http://localhost:3000"
const web = process.env.WEB_URL ?? "http://localhost:5173"
const duration = Number(process.env.DURATION ?? 10)

const targets = [
  { name: "api health", url: `${api}/api/health` },
  { name: "web SSR home", url: `${web}/` },
]

const rows = []
for (const target of targets) {
  const result = await autocannon({ url: target.url, connections: 50, duration })
  rows.push({
    target: target.name,
    "req/s": Math.round(result.requests.average),
    "p50 ms": result.latency.p50,
    "p99 ms": result.latency.p99,
    errors: result.errors + result.non2xx,
  })
}
console.table(rows)
