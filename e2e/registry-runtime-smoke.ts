import { NodeServices } from "@effect/platform-node";
import { expect, test } from "@playwright/test";
import tailwindcss from "@tailwindcss/vite";
import { Effect, FileSystem, Path } from "effect";
import { build } from "vite";
import { runBuildCommand } from "../scripts/build-platform";

test("loads the packed exports and installed registry sources on Node and Bun", async ({
  baseURL,
}) => {
  test.setTimeout(180_000);
  await Effect.runPromise(
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const repo = process.cwd();
      const root = yield* fs.makeTempDirectoryScoped({
        prefix: "krakstack-runtime-",
      });
      const src = path.join(root, "src");
      const write = (file: string, content: string) =>
        fs.writeFileString(path.join(root, file), content);
      const run = (command: readonly [string, ...string[]]) =>
        runBuildCommand(command, root);
      const add = (...items: string[]) =>
        run([
          "node",
          path.join(repo, "node_modules/shadcn/dist/index.js"),
          "add",
          "--silent",
          "--yes",
          ...items,
        ]);
      const tarball = path.join(root, "registry.tgz");
      yield* runBuildCommand(
        ["bun", "pm", "pack", "--filename", tarball],
        path.join(repo, "packages/registry"),
      );
      yield* fs.makeDirectory(src);
      yield* write(
        "package.json",
        JSON.stringify({
          name: "registry-runtime-smoke",
          private: true,
          type: "module",
        }),
      );
      yield* write(
        "tsconfig.json",
        JSON.stringify({
          compilerOptions: { jsx: "react-jsx", paths: { "@/*": ["./src/*"] } },
        }),
      );
      yield* write("src/styles.css", '@import "tailwindcss";\n');
      yield* write(
        "components.json",
        JSON.stringify({
          style: "base-vega",
          rsc: false,
          tsx: true,
          tailwind: {
            css: "src/styles.css",
            baseColor: "zinc",
            cssVariables: true,
          },
          aliases: {
            components: "@/components/ui",
            ui: "@/components/ui",
            utils: "@/lib/utils",
            lib: "@/lib",
            hooks: "@/hooks",
          },
          registries: {
            "@krak-stack": `${baseURL}/r/{name}.json`,
            "@effectcn": "https://www.effectcn.com/r/{name}.json",
          },
        }),
      );
      yield* add("button", "badge", "tabs", "command", "sidebar", "tooltip");
      yield* add(
        "@effectcn/badge",
        "@effectcn/button",
        "@effectcn/tabs",
        "@effectcn/dialog",
        "@effectcn/drawer",
        "@effectcn/combobox",
        "@effectcn/tooltip",
        "--path",
        "src/components/effectcn",
      );
      yield* run([
        "npm",
        "install",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        tarball,
        "effect@4.2.1",
        "react",
        "react-dom",
        "@base-ui/react",
        "@tanstack/highlight",
        "@tanstack/react-router",
        "@tanstack/react-virtual",
        "lucide-react",
        "cn@^0.3.0",
        "clsx",
        "tailwindcss",
        "tailwind-merge",
      ]);
      console.log(`registry tarball: ${(yield* fs.stat(tarball)).size} bytes`);
      for (const renderer of ["html", "react"]) {
        yield* write(
          "bundle.css",
          `@import "tailwindcss" source(none);\n@import "@krak-stack/registry/tailwind-${renderer}.css";\n`,
        );
        yield* write(
          "bundle.ts",
          `import "./bundle.css";
import { DataTable } from "@krak-stack/registry/data-table/${renderer}";
import { AssetTable } from "@krak-stack/registry/assets/asset-table/${renderer}";
import { CopyButton } from "@krak-stack/registry/copy-button/${renderer}";
Object.assign(globalThis, { DataTable, AssetTable, CopyButton });
`,
        );
        yield* Effect.promise(() =>
          build({
            root,
            configFile: false,
            plugins: [
              tailwindcss(),
              {
                name: "check-registry-bundle",
                generateBundle(_, bundle) {
                  const modules = new Set<string>();
                  let jsBytes = 0;
                  let cssBytes = 0;
                  for (const file of Object.values(bundle)) {
                    if (file.type === "chunk") {
                      jsBytes += Buffer.byteLength(file.code);
                      for (const id of file.moduleIds) modules.add(id);
                    } else if (file.fileName.endsWith(".css")) {
                      cssBytes += Buffer.byteLength(file.source);
                    }
                  }
                  const ids = [...modules];
                  const assetTable = ids.find((id) =>
                    id.endsWith(
                      `/dist/services/assets/client/components/asset-table/${renderer}/index.js`,
                    ),
                  );
                  const assetTableImports =
                    assetTable && this.getModuleInfo(assetTable)?.importedIds;
                  for (const component of ["data-table", "copy-button"]) {
                    const modules = ids.filter((id) =>
                      id.endsWith(
                        `/dist/components/${component}/${renderer}/index.js`,
                      ),
                    );
                    expect(modules).toHaveLength(1);
                    expect(assetTableImports).toContain(modules[0]);
                  }
                  expect(
                    ids.some((id) =>
                      id.endsWith("/dist/components/data-table/schema.js"),
                    ),
                  ).toBe(true);
                  if (renderer === "html") {
                    expect(
                      ids.filter((id) =>
                        /\/node_modules\/(?:react|react-dom|lucide-react)\/|\/@krak-stack\/registry\/dist\/.*\/react(?:\/|\.js$)/.test(
                          id,
                        ),
                      ),
                    ).toEqual([]);
                  }
                  expect(jsBytes).toBeGreaterThan(0);
                  expect(cssBytes).toBeGreaterThan(0);
                  console.log(
                    `registry ${renderer} fixture: ${jsBytes} bytes JS, ${cssBytes} bytes CSS`,
                  );
                },
              },
            ],
            build: {
              write: false,
              rolldownOptions: {
                input: path.join(root, "bundle.ts"),
                // Primitives belong to the consuming app and are outside the fixture.
                external: [/^@\/components\/(?:effectcn|ui)\//],
              },
            },
          }),
        );
      }
      yield* fs.makeDirectory(path.join(src, "lib"), { recursive: true });
      yield* write(
        "src/lib/utils.ts",
        `import { clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\nexport const cn = (...values) => twMerge(clsx(values));\n`,
      );
      const check = (source: string) =>
        Effect.gen(function* () {
          yield* write("check.ts", source);
          yield* Effect.promise(() =>
            build({
              root,
              configFile: false,
              resolve: {
                alias: [
                  { find: "#lib/cn", replacement: path.join(src, "lib/cn.ts") },
                  { find: "@", replacement: src },
                ],
              },
              ssr: { noExternal: [/^@krak-stack\/registry(?:\/|$)/] },
              build: { ssr: "check.ts", outDir: "dist" },
            }),
          );
          yield* run(["node", "dist/check.js"]);
          yield* run(["bun", "dist/check.js"]);
        });

      yield* check(`
        import assert from "node:assert/strict";
        import { Docs } from "@krak-stack/registry/docs";
        import { Docs as ReactDocs } from "@krak-stack/registry/docs/react";
        import { Docs as HtmlDocs } from "@krak-stack/registry/docs/html";
        import { MarkdownContent as ReactMarkdown } from "@krak-stack/registry/markdown/react";
        import { MarkdownContent as HtmlMarkdown } from "@krak-stack/registry/markdown/html";
        import { AppBrand as ReactAppBrand } from "@krak-stack/registry/app-brand/react";
        import { AppBrand as HtmlAppBrand } from "@krak-stack/registry/app-brand/html";
        import { ReactIsland } from "@krak-stack/registry/island/html";
        import { EffectHtmlIsland } from "@krak-stack/registry/island/react";
        import { AgentService } from "@krak-stack/registry/agent";
        assert.ok(Docs && ReactDocs && HtmlDocs && ReactMarkdown && HtmlMarkdown && AgentService.layer);
        assert.ok(ReactAppBrand && HtmlAppBrand);
        assert.ok(ReactIsland && EffectHtmlIsland);
        assert.throws(() => import.meta.resolve("@krak-stack/registry/app-brand"));
      `);
      yield* run([
        "npm",
        "uninstall",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "@krak-stack/registry",
      ]);
      yield* add(
        "@krak-stack/markdown",
        "@krak-stack/markdown-html",
        "@krak-stack/docs",
        "@krak-stack/docs-html",
        "@krak-stack/agent",
      );
      yield* check(`
        import assert from "node:assert/strict";
        import { compileMarkdown } from "./src/components/markdown/server";
        import { compilePage } from "./src/services/docs/markdown.server";
        import { AgentService } from "./src/services/agent/index";
        const body = "## Déjà vu & café\\n\\n~~~ts\\nconst answer = 42;\\n~~~";
        const doc = "---\\nslug: example\\nlocale: fr\\ntitle: Example\\ndescription: Example\\nsection: components\\norder: 1\\n---\\n" + body;
        assert.deepEqual(compilePage("example.md", doc).headings, [
          { id: "dj-vu-caf", title: "Déjà vu & café", depth: 2 }
        ]);
        assert.deepEqual(compileMarkdown(body).codeBlocks, [
          { code: "const answer = 42;", language: "ts" }
        ]);
        assert.ok(AgentService.layer);
      `);
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
