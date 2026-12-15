import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";

// The registry compiler builds both package-owned components from this package's
// source, using the same host primitive imports as the registry installs.
const registry = resolve(import.meta.dir, "../registry/dist");
const output = resolve(import.meta.dir, "dist");
for (const name of ["asset-input", "asset-table"]) {
  const path = `components/${name}`;
  if (!existsSync(resolve(registry, path, "html/index.js"))) {
    throw new Error(
      "Build @krak-stack/registry before building the Assets components.",
    );
  }
  cpSync(resolve(registry, path), resolve(output, path), { recursive: true });
}
cpSync(
  resolve(registry, "services/assets"),
  resolve(output, "services/assets"),
  {
    recursive: true,
  },
);

// Declarations copied into Assets must use public registry subpaths rather
// than relative links to the registry's internal component directories.
const declarationImports = {
  "ui/data-table.js": "@krak-stack/registry/data-table/react",
  "copy-button/index.js": "@krak-stack/registry/copy-button/html",
};
for (const path of new Bun.Glob("components/**/*.d.ts").scanSync(output)) {
  const file = Bun.file(resolve(output, path));
  let source = await file.text();
  for (const [from, to] of Object.entries(declarationImports)) {
    for (const prefix of ["../", "../../"])
      source = source.replaceAll(`"${prefix}${from}"`, `"${to}"`);
  }
  await Bun.write(file, source);
}
