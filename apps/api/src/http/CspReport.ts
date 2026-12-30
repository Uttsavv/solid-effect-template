import { Effect, Option, Schema } from "effect"
import { HttpRouter, HttpServerResponse } from "effect/http"
import { CanonicalLog } from "./CanonicalLog.ts"

const Report = Schema.Record(Schema.String, Schema.Unknown)
type Report = typeof Report.Type

const LegacyBody = Schema.Struct({ "csp-report": Report })
const ReportingApiEntry = Schema.Struct({ body: Report })

const decodeBody = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Union([LegacyBody, Schema.Array(Schema.Unknown)])),
)
const decodeEntry = Schema.decodeUnknownOption(ReportingApiEntry)

const pick = (report: Report) => ({
  document: report["document-uri"] ?? report.documentURL,
  directive: report["effective-directive"] ?? report.effectiveDirective,
  blocked: report["blocked-uri"] ?? report.blockedURL,
})

const reportsOf = (text: string): ReadonlyArray<Report> => {
  const body = Option.getOrElse(decodeBody(text), () => [])
  if ("csp-report" in body) return [body["csp-report"]]
  return body.flatMap((entry) => Option.toArray(decodeEntry(entry)).map(({ body }) => body))
}

export const CspReportRoute = HttpRouter.add("POST", "/api/csp-report", (req) =>
  Effect.gen(function* () {
    yield* CanonicalLog.annotate({ route: "csp-report" })
    const reports = reportsOf(yield* req.text)
      .slice(0, 10)
      .map(pick)
    if (reports.length > 0) {
      yield* Effect.logWarning("csp violation").pipe(Effect.annotateLogs({ csp_reports: reports }))
    }
    return HttpServerResponse.empty({ status: 204 })
  }),
)
