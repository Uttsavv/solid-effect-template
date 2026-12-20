import { Effect } from "effect"
import { HttpRouter, HttpServerResponse } from "effect/http"
import { CanonicalLog } from "./CanonicalLog.ts"

type Report = Record<string, unknown>

const pick = (report: Report) => ({
  document: report["document-uri"] ?? report.documentURL,
  directive: report["effective-directive"] ?? report.effectiveDirective,
  blocked: report["blocked-uri"] ?? report.blockedURL,
})

const reportsOf = (body: unknown): ReadonlyArray<Report> => {
  if (Array.isArray(body)) {
    return body.flatMap((entry) =>
      entry && typeof entry === "object" && "body" in entry ? [entry.body as Report] : [],
    )
  }
  if (body && typeof body === "object" && "csp-report" in body) {
    return [(body as { "csp-report": Report })["csp-report"]]
  }
  return []
}

export const CspReportRoute = HttpRouter.add("POST", "/api/csp-report", (req) =>
  Effect.gen(function* () {
    yield* CanonicalLog.annotate({ route: "csp-report" })
    const text = yield* req.text
    const parsed = yield* Effect.try(() => JSON.parse(text) as unknown).pipe(
      Effect.orElseSucceed(() => undefined),
    )
    const reports = reportsOf(parsed).slice(0, 10).map(pick)
    if (reports.length > 0) {
      yield* Effect.logWarning("csp violation").pipe(Effect.annotateLogs({ csp_reports: reports }))
    }
    return HttpServerResponse.empty({ status: 204 })
  }),
)
