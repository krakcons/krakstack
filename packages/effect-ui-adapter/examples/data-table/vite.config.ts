import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    outDir: resolve("dist/data-table"),
    rolldownOptions: {
      input: {
        client: resolve("examples/data-table/client.ts"),
        table: resolve("examples/data-table/table.css"),
      },
      output: {
        entryFileNames: "[name].js",
        assetFileNames: "[name][extname]",
      },
    },
  },
});
