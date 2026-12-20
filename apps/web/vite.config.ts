import solid from "@solidjs/vite-plugin"
import tailwind from "@tailwindcss/vite"
import { defineConfig } from "vite"

const apiTarget = process.env.API_INTERNAL_URL ?? "http://localhost:3000"

export default defineConfig({
  plugins: [
    tailwind(),
    solid({
      ssr: true,
      start: { middleware: "./src/middleware.ts", nodeServer: true },
    }),
  ],
  optimizeDeps: { exclude: ["@ui-sdk/core"] },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { "/api": { target: apiTarget, changeOrigin: false, xfwd: true } },
  },
  preview: { port: 5173, proxy: { "/api": { target: apiTarget, xfwd: true } } },
  ssr: { noExternal: true },
  build: {
    target: "es2023",
    cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"],
    sourcemap: "hidden",
  },
})
