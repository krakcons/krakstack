import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Path, Schema } from "effect";
import { icons } from "lucide";
import * as sourceLucide from "../../src/lib/lucide-effect";
import { isConsumerPrimitive } from "../../scripts/consumer-primitives";
import { isFile, runBuildCommand } from "../../scripts/build-platform";
import type { PlatformError } from "effect/PlatformError";

const buildRegistry = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const paths = yield* Path.Path;
  const { dirname, extname, relative, resolve } = paths;
  const packageRoot = yield* paths.fromFileUrl(new URL(".", import.meta.url));
  const sourceRoot = resolve(packageRoot, "../../src");
  const sourceFor = (path: string) => resolve(sourceRoot, path);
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
  yield* fs.makeDirectory(cacheRoot, { recursive: true });
  const stagingRoot = yield* fs.makeTempDirectoryScoped({
    directory: cacheRoot,
    prefix: "registry-build-",
  });
  const outputRoot = resolve(stagingRoot, "src");

  yield* runBuildCommand(
    [
      "bunx",
      "tsc",
      "-p",
      resolve(packageRoot, "tsconfig.json"),
      "--outDir",
      stagingRoot,
    ],
    packageRoot,
  );

  // Emit Assets as ESM modules instead of bundling each export in isolation.
  // The service, API, and client must share the same schemas and service tags.
  const assetModules = resolve(stagingRoot, "asset-modules");
  yield* runBuildCommand(
    [
      "bunx",
      "tsc",
      "-p",
      resolve(packageRoot, "tsconfig.assets.json"),
      "--outDir",
      assetModules,
    ],
    packageRoot,
  );
  yield* fs.copy(
    resolve(assetModules, "src/services/assets"),
    resolve(outputRoot, "services/assets"),
    { overwrite: true },
  );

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
  const packageJson = yield* Schema.decodeUnknownEffect(
    Schema.fromJsonString(RegistryPackage),
  )(yield* fs.readFileString(resolve(packageRoot, "package.json")));
  const firstFile = Effect.fnUntraced(function* (
    candidates: readonly string[],
  ) {
    for (const candidate of candidates) {
      if (yield* isFile(fs, candidate)) return candidate;
    }
  });
  const sourceCandidates = (path: string) => [
    `${path}.ts`,
    `${path}.tsx`,
    `${path}.js`,
    resolve(path, "index.ts"),
    resolve(path, "index.tsx"),
    resolve(path, "index.js"),
  ];
  const sourcePath = (path: string) =>
    firstFile([path, ...sourceCandidates(path)]);
  const modulePath = (path: string) => path.replace(/\.[jt]sx?$/, "");
  const sharedModuleImport = (path: string, output: string) => {
    const source = modulePath(path);
    const target =
      sharedModules.get(source) ?? sharedModules.get(`${source}/index`);
    if (target === undefined || target.output === output) return;
    if (target.exportPath) {
      return {
        path: `@krak-stack/registry/${target.exportPath.slice(2)}`,
        external: true,
      };
    }

    const specifier = relative(dirname(output), target.output).replaceAll(
      "\\",
      "/",
    );
    return {
      path: specifier.startsWith(".") ? specifier : `./${specifier}`,
      external: true,
    };
  };

  // Bun owns bundling and the plugin callbacks, not filesystem access.
  const sourceAliasPlugin = (output: string): Bun.BunPlugin => ({
    name: "source-alias",
    setup(build) {
      build.onResolve({ filter: /^\.{1,2}\// }, ({ path, importer }) => {
        const resolved = relative(sourceRoot, resolve(dirname(importer), path));
        const shared = sharedModuleImport(resolved, output);
        if (shared) return shared;
        if (resolved === "services/assets/client/library") {
          return {
            path: "@krak-stack/registry/assets/library",
            external: true,
          };
        }
        if (isConsumerPrimitive(resolved)) {
          return { path: `@/${resolved}`, external: true };
        }
      });
      build.onResolve({ filter: /^@\// }, async ({ path }) => {
        const shared = sharedModuleImport(path.slice(2), output);
        if (shared) return shared;
        if (isConsumerPrimitive(path.slice(2))) {
          return { path, external: true };
        }
        if (path === "@/lib/lucide-effect") {
          return {
            path: "@krak-stack/registry/lucide-effect",
            external: true,
          };
        }
        const resolved = await Effect.runPromise(
          sourcePath(sourceFor(path.slice(2))),
        );
        return resolved ? { path: resolved } : undefined;
      });
    },
  });
  const lucideCatalogPlugin: Bun.BunPlugin = {
    name: "lucide-catalog",
    setup(build) {
      build.onLoad(
        { filter: /\/lib\/lucide-effect\.ts$/ },
        async ({ path }) => {
          const source = await Effect.runPromise(fs.readFileString(path));
          return { contents: catalogSource(source), loader: "ts" };
        },
      );
    },
  };
  const componentDirectories = (yield* fs.readDirectoryEntries(
    resolve(outputRoot, "components"),
  )).filter((entry) => entry.type === "Directory");
  const entries = (yield* Effect.forEach(
    Object.entries(packageJson.exports)
      .flatMap(([exportPath, entry]) =>
        Schema.is(RegistryPackageExport)(entry)
          ? [[exportPath, entry] as const]
          : [],
      )
      .filter(
        ([, { import: path }]) =>
          !path.startsWith("./dist/services/assets/") ||
          path.startsWith("./dist/services/assets/client/components/"),
      ),
    Effect.fnUntraced(function* ([exportPath, { import: output }]) {
      const relativeOutput = output.replace(/^\.\/dist\//, "");
      if (relativeOutput.includes("*")) {
        // TypeScript already emitted declarations for the platform modules.
        return (yield* Effect.forEach(
          componentDirectories,
          Effect.fnUntraced(function* ({ name }) {
            const target = relativeOutput.replace("*", name);
            const source = yield* sourcePath(
              sourceFor(target.replace(/\.js$/, "")),
            );
            return source
              ? [
                  {
                    output: resolve(outputRoot, target),
                    source,
                    exportPath: exportPath.replace("*", name),
                  },
                ]
              : [];
          }),
          { concurrency: 16 },
        )).flat();
      }
      const sourceWithoutExtension =
        relativeOutput === "oxlint/anti-slop/index.js"
          ? resolve(packageRoot, "../../tools/oxlint/anti-slop/index")
          : resolve(sourceRoot, relativeOutput.replace(/\.js$/, ""));
      const source = yield* sourcePath(sourceWithoutExtension);

      if (!source) throw new Error(`Source not found for ${output}`);
      return [
        { output: resolve(outputRoot, relativeOutput), source, exportPath },
      ];
    }),
  )).flat();

  // The table's model, schemas, and styles are shared across renderers and services.
  const privateEntries = yield* Effect.forEach(
    ["index", "schema", "classes"],
    Effect.fnUntraced(function* (name) {
      const path = `components/data-table/${name}`;
      const output = resolve(outputRoot, `${path}.js`);
      const source = yield* sourcePath(sourceFor(path));
      if (!source) throw new Error(`Source not found for ${path}`);
      return { source, output, exportPath: undefined };
    }),
  );

  // Reuse public renderer entry points when one registry component imports another.
  const sharedModules = new Map(
    [
      ...entries.filter(({ exportPath }) =>
        /\/(?:react|html)$/.test(exportPath),
      ),
      ...privateEntries,
    ].map((entry) => [modulePath(relative(sourceRoot, entry.source)), entry]),
  );
  for (const entry of new Map(
    [...entries, ...privateEntries].map((entry) => [entry.output, entry]),
  ).values()) {
    const result = yield* Effect.promise(() =>
      Bun.build({
        entrypoints: [entry.source],
        jsx: { development: false },
        naming: "[name].[ext]",
        outdir: dirname(entry.output),
        packages: "external",
        plugins: [
          sourceAliasPlugin(entry.output),
          ...(entry.output === resolve(outputRoot, "lib/lucide-effect.js")
            ? [lucideCatalogPlugin]
            : []),
        ],
        target:
          entry.output.endsWith(".server.js") ||
          entry.output.includes("/oxlint/") ||
          entry.output.endsWith("/services/docs/registry.js") ||
          entry.output.includes("/lib/providers/") ||
          entry.output.endsWith("/services/clamav/index.js")
            ? "node"
            : "browser",
      }),
    );

    if (!result.success) {
      for (const log of result.logs) console.error(log);
      return yield* Effect.fail(
        new Error(`Registry bundling failed: ${entry.source}`),
      );
    }
  }

  const lucideDeclarations = resolve(outputRoot, "lib/lucide-effect.d.ts");
  yield* fs.writeFileString(
    lucideDeclarations,
    `${yield* fs.readFileString(lucideDeclarations)}\n${extraIcons.map((name) => `export declare const ${name}: ReturnType<typeof createLucideIcon>;\n`).join("")}`,
  );

  const files = Effect.fnUntraced(function* (
    directory: string,
  ): Effect.fn.Return<string[], PlatformError> {
    const entries = yield* fs.readDirectoryEntries(directory);
    return (yield* Effect.forEach(entries, (entry) => {
      const path = resolve(directory, entry.name);
      return entry.type === "Directory" ? files(path) : Effect.succeed([path]);
    })).flat();
  });
  const emitted = yield* files(outputRoot);

  const developmentRuntimeFiles = yield* Effect.filter(
    emitted.filter((file) => extname(file) === ".js"),
    (file) =>
      Effect.map(fs.readFileString(file), (source) =>
        source.includes("react/jsx-dev-runtime"),
      ),
    { concurrency: 16 },
  );

  if (developmentRuntimeFiles.length > 0) {
    throw new Error(
      `Production registry build contains react/jsx-dev-runtime imports:\n${developmentRuntimeFiles.join("\n")}`,
    );
  }

  const emittedSpecifier = Effect.fnUntraced(function* (
    outputFile: string,
    sourceFile: string,
    specifier: string,
  ) {
    const unresolved = specifier.startsWith("@/")
      ? sourceFor(specifier.slice(2))
      : resolve(dirname(sourceFile), specifier);
    const sourceTarget = yield* firstFile([
      ...sourceCandidates(unresolved),
      unresolved,
    ]);

    if (!sourceTarget) return specifier;

    const relativeSource = relative(sourceRoot, sourceTarget);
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
  });

  const published = new Set<string>();
  const importPattern = /(["'])(@\/[^"']+|\.{1,2}\/[^"']+)\1/g;
  for (const file of emitted) {
    if (isConsumerPrimitive(relative(outputRoot, file))) {
      continue;
    }
    if (extname(file) === ".ts") {
      const sourceFile = sourceFor(relative(outputRoot, file));
      const content = yield* fs.readFileString(file);
      const specifiers = new Set(
        Array.from(content.matchAll(importPattern), (match) => match[2]),
      );
      const replacements = new Map(
        yield* Effect.forEach(specifiers, (specifier) =>
          Effect.map(
            emittedSpecifier(file, sourceFile, specifier),
            (rewritten) => [specifier, rewritten] as const,
          ),
        ),
      );
      const next = content.replace(
        importPattern,
        (match, quote: string, specifier: string) => {
          const rewritten = replacements.get(specifier) ?? specifier;
          return rewritten === specifier
            ? match
            : `${quote}${rewritten}${quote}`;
        },
      );
      if (next !== content) yield* fs.writeFileString(file, next);
    }

    const target = resolve(distRoot, relative(outputRoot, file));
    published.add(target);
    if (yield* fs.exists(target)) {
      const current = yield* fs.readFile(target);
      const next = yield* fs.readFile(file);
      if (
        current.length === next.length &&
        current.every((byte, index) => byte === next[index])
      )
        continue;
    }
    yield* fs.makeDirectory(dirname(target), { recursive: true });
    yield* fs.rename(file, target);
  }
  for (const file of yield* files(distRoot)) {
    if (!published.has(file)) yield* fs.remove(file);
  }
});

BunRuntime.runMain(
  buildRegistry.pipe(Effect.scoped, Effect.provide(BunServices.layer)),
);
