import { createServer } from "node:http"
import { createListener } from "./dist/server/node.js"

const listener = createListener()
const port = Number(process.env.PORT || 3001)
const drainMs = Number(process.env.SHUTDOWN_DRAIN_MS || 20_000)

const logLine = (req, res, start) => {
  const status = res.statusCode
  const line = {
    level: status >= 500 ? "ERROR" : status >= 400 ? "WARN" : "INFO",
    event: "canonical-log-line",
    service: "web",
    request_id: req.headers["x-request-id"],
    http_method: req.method,
    http_path: new URL(req.url ?? "/", "http://x").pathname,
    http_status: status,
    duration_ms: Math.round((performance.now() - start) * 100) / 100,
  }
  process.stdout.write(`${JSON.stringify(line)}\n`)
}

const server = createServer((req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain", "cache-control": "no-store" })
    res.end("ok")
    return
  }
  const start = performance.now()
  res.once("finish", () => logLine(req, res, start))
  listener(req, res)
})

server.listen(port, process.env.HOST, () => {
  process.stdout.write(`${JSON.stringify({ level: "INFO", message: "listening", port })}\n`)
})

let closing = false
const shutdown = () => {
  if (closing) return
  closing = true
  server.close(() => process.exit(0))
  server.closeIdleConnections()
  setTimeout(() => process.exit(1), drainMs).unref()
}

process.on("SIGTERM", shutdown)
process.on("SIGINT", shutdown)
