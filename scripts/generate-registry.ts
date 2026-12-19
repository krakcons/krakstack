import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Cache, Effect, FileSystem, Path, Schema } from "effect";
import { Command, Flag } from "effect/cli";
import { isFile, runBuildCommand } from "./build-platform";
import {
  isConsumerPrimitive,
  consumerPrimitivesFromImports,
  scanSourceImports,
  shadcnPrimitives,
} from "./consumer-primitives";

const RegistryFields = Schema.Record(Schema.String, Schema.Unknown);
const Catalog = Schema.Struct({
  header: RegistryFields,
  items: Schema.Array(Schema.NonEmptyString),
}).annotate({ identifier: "RegistryCatalog" });
const RegistryItem = Schema.Struct({
  $schema: Schema.Literal("https://ui.shadcn.com/schema/registry-item.json"),
  name: Schema.NonEmptyString,
  type: Schema.String.check(Schema.isPattern(/^registry:/)),
  files: Schema.optional(Schema.Array(Schema.Struct({ path: Schema.String }))),
  registryDependencies: Schema.optional(Schema.Array(Schema.String)),
  docs: Schema.optional(Schema.String),
  meta: Schema.optional(RegistryFields),
}).annotate({ identifier: "RegistryItem" });

const command = Command.make(
  "generate-registry",
  { check: Flag.Boolean("check").pipe(Flag.withDefault(false)) },
  ({ check }) =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const posix = yield* Path.Path.pipe(Effect.provide(Path.layer));
      const cwd = yield* path.fromFileUrl(new URL("../", import.meta.url));
      const read = <A>(file: string, decode: (source: string) => A) =>
        fs.readFileString(path.join(cwd, file)).pipe(Effect.map(decode));

      const catalog = yield* read(
        "registry.catalog.json",
        Schema.decodeSync(Schema.fromJsonString(Catalog)),
      );
      const decodeFields = Schema.decodeSync(
        Schema.fromJsonString(RegistryFields),
      );
      const decodeItem = Schema.decodeUnknownSync(RegistryItem);
      const manifests = yield* Effect.forEach(
        catalog.items,
        (file) =>
          Effect.map(read(file, decodeFields), (manifest) => ({
            file,
            manifest,
          })),
        { concurrency: 16 },
      );
      const names = new Set<string>();
      const items = manifests.map(({ file, manifest }) => {
        const { name, files, registryDependencies, docs, meta } =
          decodeItem(manifest);
        const reactName = file.endsWith("/react/registry-item.json")
          ? `${name}-react`
          : undefined;
        // The document schema belongs to standalone files, not entries in the index.
        const { $schema: _schema, ...item } = manifest;
        if (names.has(name))
          throw new Error(`Duplicate registry item: ${name}`);
        for (const file of files ?? []) {
          if (isConsumerPrimitive(file.path.replace(/^src\//, ""))) {
            throw new Error(`${name} must use the consumer's ${file.path}`);
          }
        }
        for (const dependency of registryDependencies ?? []) {
          if (
            shadcnPrimitives.has(dependency) ||
            dependency === "@krak-stack/select"
          ) {
            throw new Error(
              `${name} must not install the consumer's ${dependency}`,
            );
          }
        }
        names.add(name);
        return {
          name,
          reactName,
          item,
          files,
          meta,
          registryDependencies,
          docs,
        };
      });
      const explicitReferences = new Map<string, string>(
        items.flatMap(({ name, reactName }) =>
          reactName
            ? [[`@krak-stack/${name}`, `@krak-stack/${reactName}`] as const]
            : [],
        ),
      );
      const explicitReference = (reference: string) =>
        explicitReferences.get(reference) ?? reference;

      const importCache = yield* Cache.make({
        capacity: 2048,
        lookup: (file: string) =>
          read(file, (source) => scanSourceImports(file, source)),
      });
      const importsFrom = (file: string) => Cache.get(importCache, file);
      const documentedItemsByName = new Map(
        yield* Effect.forEach(
          items,
          Effect.fnUntraced(function* (entry) {
            const primitives = (yield* Effect.forEach(
              (entry.files ?? []).filter(({ path }) => /\.[jt]sx?$/.test(path)),
              ({ path }) =>
                Effect.map(importsFrom(path), (imports) =>
                  consumerPrimitivesFromImports(path, imports),
                ),
            )).flat();
            return [entry.name, { ...entry, primitives }] as const;
          }),
          { concurrency: 16 },
        ),
      );

      const registryPrimitives = (
        name: string,
        seen = new Set<string>(),
      ): string[] => {
        if (seen.has(name)) return [];
        seen.add(name);
        const entry = documentedItemsByName.get(name);
        if (!entry) return [];
        return [
          ...entry.primitives,
          ...(entry.registryDependencies ?? []).flatMap((reference) =>
            reference.startsWith("@krak-stack/")
              ? registryPrimitives(reference.slice("@krak-stack/".length), seen)
              : [],
          ),
        ];
      };

      const uniqueSorted = (references: Iterable<string>) =>
        [...new Set(references)].sort();
      const documentedItems = items.flatMap(
        ({ name, reactName, item, meta, registryDependencies, docs }) => {
          const externalRegistryDependencies = uniqueSorted(
            registryPrimitives(name),
          );
          if (reactName && names.has(reactName))
            throw new Error(`Duplicate registry item: ${reactName}`);
          const published = {
            ...item,
            name: reactName ?? name,
            ...(registryDependencies && {
              registryDependencies: registryDependencies.map(explicitReference),
            }),
            ...(docs && {
              docs: docs.replace(
                /(?<=\bshadcn@latest add )@krak-stack\/[\w-]+/g,
                explicitReference,
              ),
            }),
            ...(externalRegistryDependencies.length > 0 && {
              meta: { ...meta, externalRegistryDependencies },
            }),
          };
          // Keep the old URL installable even without a configured registry alias.
          return reactName ? [published, { ...published, name }] : [published];
        },
      );

      // Package-only docs pages have no registry item to carry their metadata.
      const packagePrimitives = Effect.fnUntraced(function* (
        file: string,
        componentRoot: string,
        seen: Set<string>,
      ): Effect.fn.Return<
        string[],
        import("effect/PlatformError").PlatformError
      > {
        if (seen.has(file)) return [];
        seen.add(file);
        const imports = yield* importsFrom(file);
        const inherited = yield* Effect.forEach(
          imports,
          Effect.fnUntraced(function* (reference) {
            const registryImport =
              /^@krak-stack\/registry\/([^/]+)(?:\/(react|html))?$/.exec(
                reference,
              );
            if (registryImport)
              return registryPrimitives(
                registryImport[2] === "html"
                  ? `${registryImport[1]}-html`
                  : registryImport[1],
              );
            if (!reference.startsWith(".")) return [];
            const local = posix.join(posix.dirname(file), reference);
            if (!local.startsWith(`${componentRoot}/`)) return [];
            const stem = local.replace(/\.[jt]sx?$/, "");
            for (const candidate of [
              `${stem}.ts`,
              `${stem}.tsx`,
              `${local}/index.ts`,
              `${local}/index.tsx`,
            ]) {
              if (yield* isFile(fs, path.join(cwd, candidate)))
                return yield* packagePrimitives(candidate, componentRoot, seen);
            }
            return [];
          }),
        );
        return [
          ...consumerPrimitivesFromImports(file, imports),
          ...inherited.flat(),
        ];
      });

      const descriptions = yield* fs.glob(
        "packages/*/src/components/*/description.en.md",
        { root: cwd },
      );
      const packageEntries = yield* Effect.forEach(
        descriptions.sort(),
        Effect.fnUntraced(function* (description) {
          const directory = posix.dirname(description);
          for (const file of [
            `${directory}/react/index.tsx`,
            `${directory}/react/index.ts`,
          ]) {
            if (yield* isFile(fs, path.join(cwd, file)))
              return [
                directory,
                uniqueSorted(
                  yield* packagePrimitives(
                    file,
                    posix.dirname(directory),
                    new Set(),
                  ),
                ),
              ] as const;
          }
          return [directory, []] as const;
        }),
        { concurrency: 8 },
      );

      const formatted = yield* runBuildCommand(
        ["bun", "fmt", "--stdin-filepath=registry.json"],
        cwd,
        JSON.stringify({ ...catalog.header, items: documentedItems }, null, 2),
      );

      for (const [file, next] of [
        ["registry.json", formatted],
        [
          "src/lib/package-registry-primitives.generated.json",
          `${JSON.stringify(Object.fromEntries(packageEntries), null, 2)}\n`,
        ],
      ] as const) {
        const output = path.join(cwd, file);
        if (
          (yield* fs.exists(output)) &&
          (yield* fs.readFileString(output)) === next
        )
          continue;
        if (check) {
          return yield* Effect.fail(
            new Error(`${file} is stale; run bun run registry:generate.`),
          );
        }
        yield* fs.writeFileString(output, next);
      }
    }),
);

BunRuntime.runMain(
  Command.run(command, { version: "0.0.0" }).pipe(
    Effect.provide(BunServices.layer),
  ),
);
