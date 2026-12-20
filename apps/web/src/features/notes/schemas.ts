import { NoteLimits } from "@app/contract"
import { z } from "zod"

export const NoteFields = z.object({
  title: z.string().trim().min(1, "Give the note a title").max(NoteLimits.titleMax),
  body: z.string().max(NoteLimits.bodyMax).default(""),
})
