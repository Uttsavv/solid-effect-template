import autocannon from "autocannon"

const api = process.env.API_URL ?? "http://localhost:3000"
const web = process.env.WEB_URL ?? "http://localhost:5173"
const duration = Number(process.env.DURATION ?? 10)

const signUp = async () => {
  const res = await fetch(`${api}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: web },
    body: JSON.stringify({
      name: "Load Test",
      email: `load-${Date.now()}@example.com`,
      password: "load-test-password",
    }),
  })
  if (!res.ok) throw new Error(`sign-up failed: ${res.status}`)
  return res.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ")
}

const cookie = await signUp()

const targets = [
  { name: "api health", url: `${api}/api/health`, headers: {} },
  { name: "web SSR home", url: `${web}/`, headers: {} },
  { name: "api notes (signed in)", url: `${api}/api/notes`, headers: { cookie } },
  { name: "web SSR notes (signed in)", url: `${web}/notes`, headers: { cookie } },
]

const rows = []
for (const target of targets) {
  const result = await autocannon({
    url: target.url,
    headers: target.headers,
    connections: 50,
    duration,
  })
  rows.push({
    target: target.name,
    "req/s": Math.round(result.requests.average),
    "p50 ms": result.latency.p50,
    "p99 ms": result.latency.p99,
    errors: result.errors + result.non2xx,
  })
}
console.table(rows)
