import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Path } from "effect";

BunRuntime.runMain(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const paths = yield* Path.Path;
    const root = yield* paths.fromFileUrl(new URL(".", import.meta.url));
    const { resolve } = paths;
    // The registry compiler builds both package-owned components from this package's
    // source, using the same host primitive imports as the registry installs.
    const registry = resolve(root, "../registry/dist");
    const output = resolve(root, "dist");
    for (const name of ["asset-input", "asset-table"]) {
      const path = `components/${name}`;
      if (!(yield* fs.exists(resolve(registry, path, "html/index.js")))) {
        throw new Error(
          "Build @krak-stack/registry before building the Assets components.",
        );
      }
      yield* fs.makeDirectory(resolve(output, "components"), {
        recursive: true,
      });
      yield* fs.copy(resolve(registry, path), resolve(output, path), {
        overwrite: true,
      });
    }
    yield* fs.makeDirectory(resolve(output, "services"), { recursive: true });
    yield* fs.copy(
      resolve(registry, "services/assets"),
      resolve(output, "services/assets"),
      {
        overwrite: true,
      },
    );

    // Declarations copied into Assets must use public registry subpaths rather
    // than relative links to the registry's internal component directories.
    const declarationImports = {
      "ui/data-table.js": "@krak-stack/registry/data-table/react",
      "copy-button/index.js": "@krak-stack/registry/copy-button/html",
    };
    for (const path of yield* fs.glob(
      ["components/**/*.d.ts", "!components/**/*.d.ts/"],
      { root: output },
    )) {
      const file = resolve(output, path);
      let source = yield* fs.readFileString(file);
      for (const [from, to] of Object.entries(declarationImports)) {
        for (const prefix of ["../", "../../"])
          source = source.replaceAll(`"${prefix}${from}"`, `"${to}"`);
      }
      yield* fs.writeFileString(file, source);
    }
  }).pipe(Effect.provide(BunServices.layer)),
);
