/// <reference types="bun" />

import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Path } from "effect";
import { isFile, runBuildCommand } from "../../scripts/build-platform.js";

BunRuntime.runMain(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const paths = yield* Path.Path;
    const { resolve } = paths;
    const root = yield* paths.fromFileUrl(new URL(".", import.meta.url));
    const output = resolve(root, "dist");
    const declarationsRoot = resolve(output, ".admin-declarations");
    for (const directory of [
      declarationsRoot,
      resolve(output, "admin-ui"),
      resolve(output, "admin/client"),
      resolve(output, "components"),
    ]) {
      yield* fs.remove(directory, { recursive: true, force: true });
    }

    yield* runBuildCommand(
      ["bunx", "tsc", "-p", resolve(root, "tsconfig.admin.build.json")],
      root,
    );

    // Keep only this package's declarations. Shared primitives stay owned by registry.
    const declarations = resolve(
      declarationsRoot,
      "packages/notifications/src",
    );
    for (const entry of yield* fs.glob(["**/*.d.ts", "!**/*.d.ts/"], {
      root: declarations,
    })) {
      const source = resolve(declarations, entry);
      if ((yield* fs.readFileString(source)).includes('"@/'))
        throw new Error(`Private source alias leaked into ${entry}`);
      const destination = resolve(output, entry);
      yield* fs.makeDirectory(resolve(destination, ".."), { recursive: true });
      yield* fs.copyFile(source, destination);
    }
    yield* fs.remove(declarationsRoot, { recursive: true, force: true });

    const sourceRoot = resolve(root, "../../src");
    const sourceAlias: Bun.BunPlugin = {
      name: "krakstack-primitives",
      setup(build) {
        build.onResolve({ filter: /^@\// }, ({ path }) =>
          Effect.runPromise(
            Effect.gen(function* () {
              const base = resolve(sourceRoot, path.slice(2));
              for (const source of [
                base,
                `${base}.ts`,
                `${base}.tsx`,
                resolve(base, "index.ts"),
                resolve(base, "index.tsx"),
              ]) {
                if (yield* isFile(fs, source)) return { path: source };
              }
            }),
          ),
        );
      },
    };
    const components = yield* fs.glob(
      [
        "components/*/react/index.{ts,tsx}",
        "!components/*/react/index.{ts,tsx}/",
      ],
      {
        root: resolve(root, "src"),
      },
    );
    // Bun owns bundling and the plugin boundary; the surrounding build uses Effect.
    const result = yield* Effect.promise(() =>
      Bun.build({
        entrypoints: [
          ...components,
          "admin/client/atoms.ts",
          "admin/client/hooks.ts",
        ].map((entry) => resolve(root, "src", entry)),
        outdir: output,
        root: resolve(root, "src"),
        naming: {
          entry: "[dir]/[name].js",
          chunk: "admin-ui/[name]-[hash].js",
        },
        splitting: true,
        packages: "external",
        target: "browser",
        jsx: { development: false },
        plugins: [sourceAlias],
      }),
    );
    if (!result.success) {
      for (const log of result.logs) console.error(log);
      return yield* Effect.fail(
        new Error("Notifications admin bundling failed"),
      );
    }

    // Declaration bootstrap aliases must never bundle registry components or their
    // provider context into this package. Both packages must share one locale context.
    const javascript = (yield* Effect.forEach(result.outputs, ({ path }) =>
      fs.readFileString(path),
    )).join("\n");
    for (const dependency of [
      "data-table",
      "form",
      "krakstack-provider",
      "code-block",
    ]) {
      if (!javascript.includes(`"@krak-stack/registry/${dependency}/react"`))
        throw new Error(
          `Shared registry ${dependency} import was bundled or lost`,
        );
    }
    if (javascript.includes("KrakstackContext"))
      throw new Error(
        "Admin package contains a duplicate registry locale context",
      );
  }).pipe(Effect.provide(BunServices.layer)),
);
