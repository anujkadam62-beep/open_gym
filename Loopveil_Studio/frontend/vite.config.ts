import { fileURLToPath, URL } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

const fromProject = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  base: "/overview/",
  plugins: [tailwindcss()],
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  resolve: { alias: { "@": fromProject("./src") } },
  build: {
    outDir: fromProject("../web/overview"),
    emptyOutDir: true,
    license: { fileName: "LICENSE.dependencies.md" },
    lib: {
      entry: fromProject("./src/overview.tsx"),
      formats: ["es"],
      fileName: () => "overview.js",
      cssFileName: "overview",
    },
  },
})
