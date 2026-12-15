import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, relative, resolve } from "node:path";
import { Schema } from "effect";
import { icons } from "lucide";
import * as sourceLucide from "../../src/lib/lucide-effect";
import { isConsumerPrimitive } from "../../scripts/consumer-primitives";

const packageRoot = import.meta.dir;
const sourceRoot = resolve(packageRoot, "../../src");
const assetRoot = resolve(packageRoot, "../assets/src");
const assetComponents = ["asset-input", "asset-table"];
const isAssetSource = (path: string) =>
  assetComponents.some((name) => path.startsWith(`components/${name}/`)) ||
  path.startsWith("services/assets/");
const sourceFor = (path: string) =>
  resolve(isAssetSource(path) ? assetRoot : sourceRoot, path);
const distRoot = resolve(packageRoot, "dist");

// Expand the catalog only for the public npm entry, not for copied sources
// or for components that use the small built-in icon set.
const extraIcons = Object.keys(icons)
  .filter((name) => !Object.hasOwn(sourceLucide, name))
  .sort();
const catalogSource = (source: string) =>
  source.replaceAll(
    " = createLucideIcon(",
    " = /* @__PURE__ */ createLucideIcon(",
  ) +
  "\nimport {\n" +
  extraIcons.map((name) => `  ${name} as _lucide_${name},\n`).join("") +
  '} from "lucide";\n' +
  extraIcons
    .map(
      (name) =>
        `export const ${name} = /* @__PURE__ */ createLucideIcon(_lucide_${name});\n`,
    )
    .join("");

// Vite resolves workspace exports from dist while builds and tests run.
// Keep the previous build in place until the new one is ready to publish.
const cacheRoot = resolve(packageRoot, "node_modules/.cache");
mkdirSync(cacheRoot, { recursive: true });
const stagingRoot = mkdtempSync(resolve(cacheRoot, "registry-build-"));
const outputRoot = resolve(stagingRoot, "src");
process.on("exit", () => rmSync(stagingRoot, { force: true, recursive: true }));

const compile = Bun.spawnSync({
  cmd: [
    "bunx",
    "tsc",
    "-p",
    resolve(packageRoot, "tsconfig.json"),
    "--outDir",
    stagingRoot,
  ],
  cwd: packageRoot,
  stderr: "inherit",
  stdout: "inherit",
});

if (!compile.success) process.exit(compile.exitCode);

for (const path of [
  ...assetComponents.map((name) => `components/${name}`),
  "services/assets",
]) {
  const declarations = resolve(stagingRoot, "packages/assets/src", path);
  cpSync(declarations, resolve(outputRoot, path), { recursive: true });
}

const RegistryPackageExport = Schema.Struct({
  import: Schema.String,
  types: Schema.optional(Schema.String),
}).annotate({ identifier: "RegistryPackageExport" });
const RegistryPackage = Schema.Struct({
  exports: Schema.Record(
    Schema.String,
    Schema.Union([RegistryPackageExport, Schema.String]),
  ),
}).annotate({ identifier: "RegistryPackage" });
const packageJson = Schema.decodeUnknownSync(RegistryPackage)(
  await Bun.file(resolve(packageRoot, "package.json")).json(),
);
const sourcePath = (path: string) =>
  [
    path,
    `${path}.ts`,
    `${path}.tsx`,
    `${path}.js`,
    resolve(path, "index.ts"),
    resolve(path, "index.tsx"),
    resolve(path, "index.js"),
  ].find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
const sourceAliasPlugin: Bun.BunPlugin = {
  name: "source-alias",
  setup(build) {
    build.onResolve({ filter: /^\.{1,2}\// }, ({ path, importer }) => {
      const resolved = relative(sourceRoot, resolve(dirname(importer), path));
      if (isConsumerPrimitive(resolved)) {
        return { path: `@/${resolved}`, external: true };
      }
    });
    build.onResolve({ filter: /^@\// }, ({ path }) => {
      if (isConsumerPrimitive(path.slice(2))) {
        return { path, external: true };
      }
      // Share the message-log context with consumers of the public hook.
      if (path === "@/lib/effect-ui-adapter/react") {
        return {
          path: "@krak-stack/registry/effect-ui-adapter/react",
          external: true,
        };
      }
      if (path === "@/lib/lucide-effect") {
        return {
          path: "@krak-stack/registry/lucide-effect",
          external: true,
        };
      }
      const resolved = sourcePath(sourceFor(path.slice(2)));
      return resolved ? { path: resolved } : undefined;
    });
  },
};
const sourceTransformPlugin = (
  includeLucideCatalog: boolean,
): Bun.BunPlugin => ({
  name: "source-transform",
  setup(build) {
    build.onLoad({ filter: /\.[cm]?[jt]sx?$/ }, ({ path }) => {
      const contents = readFileSync(path, "utf8")
        .replaceAll(
          '"@/components/ui/krakstack-provider"',
          '"@krak-stack/registry/krakstack-provider/react"',
        )
        .replaceAll(
          '"@/components/krakstack-provider/html"',
          '"@krak-stack/registry/krakstack-provider/html"',
        );
      const extension = extname(path);
      const loader =
        extension === ".tsx"
          ? "tsx"
          : extension === ".ts"
            ? "ts"
            : extension === ".jsx"
              ? "jsx"
              : "js";
      return {
        contents:
          includeLucideCatalog &&
          path === resolve(sourceRoot, "lib/lucide-effect.ts")
            ? catalogSource(contents)
            : contents,
        loader,
      };
    });
  },
});
const entries = Object.values(packageJson.exports)
  .filter(Schema.is(RegistryPackageExport))
  .flatMap(({ import: output }) => {
    const relativeOutput = output.replace(/^\.\/dist\//, "");
    if (relativeOutput.includes("*")) {
      // TypeScript already emitted declarations for the platform modules.
      return readdirSync(resolve(outputRoot, "components"), {
        withFileTypes: true,
      })
        .filter((entry) => entry.isDirectory())
        .flatMap(({ name }) => {
          const target = relativeOutput.replace("*", name);
          const source = sourcePath(sourceFor(target.replace(/\.js$/, "")));
          return source
            ? [{ output: resolve(outputRoot, target), source }]
            : [];
        });
    }
    const sourceWithoutExtension =
      relativeOutput === "oxlint/anti-slop/index.js"
        ? resolve(packageRoot, "../../tools/oxlint/anti-slop/index")
        : resolve(sourceRoot, relativeOutput.replace(/\.js$/, ""));
    const source = sourcePath(sourceWithoutExtension);

    if (!source) throw new Error(`Source not found for ${output}`);
    return [{ output: resolve(outputRoot, relativeOutput), source }];
  });

for (const entry of new Map(
  entries.map((entry) => [entry.output, entry]),
).values()) {
  const result = await Bun.build({
    entrypoints: [entry.source],
    jsx: { development: false },
    naming: "[name].[ext]",
    outdir: dirname(entry.output),
    packages: "external",
    plugins: [
      sourceTransformPlugin(
        entry.output === resolve(outputRoot, "lib/lucide-effect.js"),
      ),
      sourceAliasPlugin,
    ],
    target: entry.output.endsWith(".server.js")
      ? "bun"
      : entry.output.includes("/oxlint/") ||
          entry.output.endsWith("/services/docs/registry.js") ||
          entry.output.endsWith("/lib/provider-cnpg/index.js") ||
          entry.output.endsWith("/services/clamav/index.js")
        ? "node"
        : "browser",
  });

  if (!result.success) {
    for (const log of result.logs) console.error(log);
    process.exit(1);
  }
}

appendFileSync(
  resolve(outputRoot, "lib/lucide-effect.d.ts"),
  `\n${extraIcons.map((name) => `export declare const ${name}: ReturnType<typeof createLucideIcon>;\n`).join("")}`,
);

const files = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });

const developmentRuntimeFiles = files(outputRoot).filter(
  (file) =>
    extname(file) === ".js" &&
    readFileSync(file, "utf8").includes("react/jsx-dev-runtime"),
);

if (developmentRuntimeFiles.length > 0) {
  throw new Error(
    `Production registry build contains react/jsx-dev-runtime imports:\n${developmentRuntimeFiles.join("\n")}`,
  );
}

const emittedSpecifier = (
  outputFile: string,
  sourceFile: string,
  specifier: string,
) => {
  const unresolved = specifier.startsWith("@/")
    ? sourceFor(specifier.slice(2))
    : resolve(dirname(sourceFile), specifier);
  const sourceTarget = [
    `${unresolved}.ts`,
    `${unresolved}.tsx`,
    `${unresolved}.js`,
    resolve(unresolved, "index.ts"),
    resolve(unresolved, "index.tsx"),
    resolve(unresolved, "index.js"),
    unresolved,
  ].find((candidate) => existsSync(candidate) && statSync(candidate).isFile());

  if (!sourceTarget) return specifier;

  const assetPath = relative(assetRoot, sourceTarget);
  const relativeSource = isAssetSource(assetPath)
    ? assetPath
    : relative(sourceRoot, sourceTarget);
  if (isConsumerPrimitive(relativeSource)) {
    return `@/${relativeSource.replace(/\.(?:tsx?|jsx?)$/, "")}`;
  }

  const outputTarget = resolve(
    outputRoot,
    relativeSource.replace(/\.(?:tsx?|jsx?)$/, ".js"),
  );
  let rewritten = relative(dirname(outputFile), outputTarget).replaceAll(
    "\\",
    "/",
  );
  if (!rewritten.startsWith(".")) rewritten = `./${rewritten}`;
  return rewritten;
};

for (const file of files(outputRoot)) {
  if (isConsumerPrimitive(relative(outputRoot, file))) {
    rmSync(file);
    continue;
  }
  if (extname(file) !== ".ts") continue;

  const sourceFile = sourceFor(relative(outputRoot, file));
  const content = readFileSync(file, "utf8").replace(
    /(["'])(@\/[^"']+|\.{1,2}\/[^"']+)\1/g,
    (match, quote: string, specifier: string) => {
      const rewritten = emittedSpecifier(file, sourceFile, specifier);
      return rewritten === specifier ? match : `${quote}${rewritten}${quote}`;
    },
  );
  writeFileSync(file, content);
}

const published = new Set<string>();
for (const file of files(outputRoot)) {
  const target = resolve(distRoot, relative(outputRoot, file));
  published.add(target);
  if (existsSync(target) && readFileSync(file).equals(readFileSync(target))) {
    continue;
  }
  mkdirSync(dirname(target), { recursive: true });
  renameSync(file, target);
}
for (const file of files(distRoot)) {
  if (!published.has(file)) rmSync(file);
}
