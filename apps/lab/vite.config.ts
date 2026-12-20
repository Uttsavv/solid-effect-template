import solid from "@solidjs/vite-plugin"
import tailwind from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig(({ command }) => {
  if (command === "build") {
    throw new Error("@app/lab is a development workbench and is never built. See docs/adr/0015.")
  }
  return {
    plugins: [tailwind(), solid()],
    optimizeDeps: { exclude: ["@ui-sdk/core"] },
    server: { port: 5180, strictPort: true },
  }
})
