import { type Cause, Context, Effect } from "effect"

export const CanonicalLogFields = Context.Reference<Record<string, unknown> | undefined>(
  "app/CanonicalLogFields",
  { defaultValue: () => undefined },
)

export const CanonicalLog = {
  annotate: (fields: Record<string, unknown>) =>
    Effect.map(Effect.service(CanonicalLogFields), (target) => {
      if (target) Object.assign(target, fields)
    }),
}

const PARAMS = /\s*params:[\s\S]*$/

const describe = (value: unknown): string => {
  if (value instanceof Error || (typeof value === "object" && value !== null)) {
    const error = value as { _tag?: unknown; name?: unknown; message?: unknown; stack?: unknown }
    const name = typeof error._tag === "string" ? error._tag : String(error.name ?? "Error")
    const message = typeof error.message === "string" ? error.message.replace(PARAMS, "") : ""
    const stack =
      typeof error.stack === "string"
        ? error.stack.split("\n").filter((l) => /^\s+at /.test(l))
        : []
    return [`${name}: ${message}`, ...stack.slice(0, 8)].join("\n")
  }
  return String(value).replace(PARAMS, "")
}

export const describeFailure = (cause: Cause.Cause<unknown>) =>
  cause.reasons
    .flatMap((reason) =>
      reason._tag === "Fail"
        ? [describe(reason.error)]
        : reason._tag === "Die"
          ? [describe(reason.defect)]
          : [],
    )
    .join("\n\n")
