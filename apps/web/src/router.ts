import { createRouter, defineRoutes } from "@solidjs/router"
import { lazy } from "solid-js"
import Home from "./routes/Home.tsx"

const routes = defineRoutes([
  { path: "/", component: Home },
  { path: "/login", component: lazy(() => import("./routes/Login.tsx")) },
  { path: "/signup", component: lazy(() => import("./routes/Signup.tsx")) },
  { path: "/notes", component: lazy(() => import("./routes/Notes.tsx")) },
  { path: "*404", component: lazy(() => import("./routes/NotFound.tsx")) },
])

export const Router = createRouter({ routes })
