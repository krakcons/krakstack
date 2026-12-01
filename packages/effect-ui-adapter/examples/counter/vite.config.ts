import { resolve } from "node:path";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";

export default defineConfig({
  // Keep the message recorder and compile Solid JSX only in Solid files.
  resolve: { conditions: ["module", "browser", "development"] },
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [solid({ include: ["**/*.solid.tsx", "**/solid.client.tsx"] })],
  build: {
    outDir: resolve("dist/counter"),
    rolldownOptions: {
      input: resolve("examples/counter/client.tsx"),
      output: { entryFileNames: "client.js", codeSplitting: false },
    },
  },
});
