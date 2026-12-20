import { Note } from "@app/contract"
import { Schema } from "effect"
import { Bench } from "tinybench"

const now = new Date().toISOString()
const notes = Array.from({ length: 200 }, (_, i) => ({
  id: crypto.randomUUID(),
  title: `Note ${i}`,
  body: "x".repeat(200),
  createdAt: now,
  updatedAt: now,
}))
const json = JSON.stringify(notes)
const decode = Schema.decodeUnknownSync(Schema.Array(Note))
const encode = Schema.encodeSync(Schema.Array(Note))
const decoded = decode(notes)

const bench = new Bench({ time: 1000 })
bench
  .add("JSON.parse 200 notes", () => JSON.parse(json))
  .add("Schema decode 200 notes", () => decode(JSON.parse(json)))
  .add("Schema encode 200 notes", () => encode(decoded))

await bench.run()
console.table(bench.table())
