import { createRouter, defineRoutes, intentPreload } from "@solidjs/router"
import { lazy } from "solid-js"

const routes = defineRoutes([
  { path: "/", component: lazy(() => import("./routes/Home.tsx")) },
  { path: "/login", component: lazy(() => import("./routes/Login.tsx")) },
  { path: "/signup", component: lazy(() => import("./routes/Signup.tsx")) },
  {
    path: "/notes",
    component: lazy(() => import("./routes/Notes.tsx")),
    preload: () => {
      void import("./features/notes/index.ts").then((notes) => notes.preloadNotes())
    },
  },
  { path: "*404", component: lazy(() => import("./routes/NotFound.tsx")) },
])

export const Router = createRouter({ routes, preloadLinks: intentPreload() })
