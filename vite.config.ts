import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
import { paraglideVitePlugin } from "@inlang/paraglide-js";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { compileMarkdown } from "./src/lib/markdown/server";

const config = defineConfig({
  resolve: {
    dedupe: ["effect"],
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    tsconfigPaths: true,
  },
  optimizeDeps: {
    // Resolve packaged UI imports against this app's primitive modules.
    exclude: ["@krak-stack/registry", "@krak-stack/notifications"],
    // The preview host loads lazily. Prebundle its Effect UI entry points
    // together so Kit parts and HTML builders share the same runtime.
    include: [
      "@effect/ui-devtools",
      "effect",
      "effect/ui",
      "effect/ui/html",
      "effect/ui/kit",
    ],
  },
  ssr: { noExternal: ["@krak-stack/registry", "@krak-stack/notifications"] },
  server: {
    port: Number(process.env.PORT) || 3000,
  },
  plugins: [
    {
      name: "markdown-preview",
      async load(id) {
        if (
          !/\/src\/components\/markdown\/preview\.(?:en|fr)\.md\?compiled-markdown$/.test(
            id,
          )
        )
          return;
        const file = id.slice(0, -"?compiled-markdown".length);
        this.addWatchFile(file);
        const { html, codeBlocks } = compileMarkdown(
          await Bun.file(file).text(),
        );
        return `export default ${JSON.stringify({ html, codeBlocks })};`;
      },
    },
    paraglideVitePlugin({
      project: "./project.inlang",
      outdir: "./src/paraglide",
      strategy: ["url", "cookie", "preferredLanguage", "baseLocale"],
      cookieName: "locale",
      urlPatterns: [
        {
          pattern: "/:path(.*)?",
          localized: [
            ["en", "/en/:path(.*)?"],
            ["fr", "/fr/:path(.*)?"],
          ],
        },
      ],
      routeStrategies: [
        { match: "/api/:path(.*)?", exclude: true },
        { match: "/sitemap.xml", exclude: true },
        { match: "/llms.txt", exclude: true },
      ],
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
});

export default config;
