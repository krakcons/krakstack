import { paraglideVitePlugin } from "@inlang/paraglide-js";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  // Keep the Effect UI message recorder in this local demo bundle.
  resolve: { conditions: ["module", "browser", "development"] },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    paraglideVitePlugin({
      project: resolve("../../project.inlang"),
      outdir: resolve("dist/paraglide"),
      strategy: ["baseLocale"],
    }),
  ],
  build: {
    outDir: resolve("dist/crud"),
    rolldownOptions: {
      input: resolve("examples/crud/client.tsx"),
      output: { entryFileNames: "client.js", codeSplitting: false },
    },
  },
});
