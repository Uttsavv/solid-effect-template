import { z } from "zod"

export default {
  server: {
    API_INTERNAL_URL: z.url().default("http://localhost:3000"),
  },
  client: {
    VITE_APP_NAME: z.string().min(1).default("App"),
    VITE_ANALYTICS: z.enum(["none", "console", "api"]).default("none"),
  },
}
