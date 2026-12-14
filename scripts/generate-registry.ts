import { fileURLToPath } from "node:url";
import { posix } from "node:path";
import { Schema } from "effect";
import {
  isConsumerPrimitive,
  consumerPrimitivesFromImports,
  scanSourceImports,
  shadcnPrimitives,
} from "./consumer-primitives";

const RegistryFields = Schema.Record(Schema.String, Schema.Unknown);
const OrderedItem = Schema.Struct({
  order: Schema.Int,
  item: RegistryFields,
}).annotate({ identifier: "OrderedRegistryItem" });
const Catalog = Schema.Struct({
  header: RegistryFields,
  entries: Schema.Array(OrderedItem),
}).annotate({ identifier: "RegistryCatalog" });
const ItemName = Schema.Struct({ name: Schema.NonEmptyString }).annotate({
  identifier: "RegistryItemName",
});
const ItemOwnership = Schema.Struct({
  files: Schema.optional(Schema.Array(Schema.Struct({ path: Schema.String }))),
  registryDependencies: Schema.optional(Schema.Array(Schema.String)),
  meta: Schema.optional(RegistryFields),
}).annotate({ identifier: "RegistryItemOwnership" });

const root = new URL("../", import.meta.url);
const cwd = fileURLToPath(root);
const read = async <A>(path: string, decode: (source: string) => A) =>
  decode(await Bun.file(new URL(path, root)).text());

const catalog = await read(
  "registry.catalog.json",
  Schema.decodeSync(Schema.fromJsonString(Catalog)),
);
const decodeEntries = Schema.decodeSync(
  Schema.fromJsonString(Schema.Array(OrderedItem)),
);
const featurePaths = [
  ...new Bun.Glob("src/components/*/registry.json").scanSync({
    cwd,
    onlyFiles: true,
  }),
  "src/services/docs/components/registry.json",
  ...new Bun.Glob("src/services/*/client/components/*/registry.json").scanSync({
    cwd,
    onlyFiles: true,
  }),
];
const features = await Promise.all(
  featurePaths.map((path) => read(path, decodeEntries)),
);
const entries = [...catalog.entries, ...features.flat()].sort(
  (a, b) => a.order - b.order,
);
const names = new Set<string>();
const orders = new Set<number>();
const decodeName = Schema.decodeUnknownSync(ItemName);
const items = entries.map(({ order, item }) => {
  const { name } = decodeName(item);
  if (names.has(name)) throw new Error(`Duplicate registry item: ${name}`);
  if (orders.has(order))
    throw new Error(`Duplicate registry order ${order}: ${name}`);
  const { files, registryDependencies, meta } =
    Schema.decodeUnknownSync(ItemOwnership)(item);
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
      throw new Error(`${name} must not install the consumer's ${dependency}`);
    }
  }
  names.add(name);
  orders.add(order);
  return { name, item, files, meta, registryDependencies };
});

const sourceImports = new Map<string, Promise<string[]>>();
const importsFrom = (path: string) => {
  const existing = sourceImports.get(path);
  if (existing) return existing;
  const imports = Bun.file(new URL(path, root))
    .text()
    .then((source) => scanSourceImports(path, source));
  sourceImports.set(path, imports);
  return imports;
};
const documentedItemsByName = new Map(
  await Promise.all(
    items.map(async (entry) => {
      const primitives = (
        await Promise.all(
          (entry.files ?? [])
            .filter(({ path }) => /\.[jt]sx?$/.test(path))
            .map(async ({ path }) =>
              consumerPrimitivesFromImports(path, await importsFrom(path)),
            ),
        )
      ).flat();
      return [entry.name, { ...entry, primitives }] as const;
    }),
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
const documentedItems = items.map(({ name, item, meta }) => {
  const externalRegistryDependencies = uniqueSorted(registryPrimitives(name));
  return externalRegistryDependencies.length > 0
    ? { ...item, meta: { ...meta, externalRegistryDependencies } }
    : item;
});

// Package-only docs pages have no registry item to carry their metadata.
const packagePrimitives = async (
  path: string,
  componentRoot: string,
  seen: Set<string>,
): Promise<string[]> => {
  if (seen.has(path)) return [];
  seen.add(path);
  const imports = await importsFrom(path);
  const inherited = await Promise.all(
    imports.map(async (reference) => {
      const registryImport =
        /^@krak-stack\/registry\/([^/]+)(?:\/(react|html))?$/.exec(reference);
      if (registryImport)
        return registryPrimitives(
          registryImport[2] === "html"
            ? `${registryImport[1]}-html`
            : registryImport[1],
        );
      if (!reference.startsWith(".")) return [];
      const local = posix.join(posix.dirname(path), reference);
      if (!local.startsWith(`${componentRoot}/`)) return [];
      const stem = local.replace(/\.[jt]sx?$/, "");
      for (const candidate of [
        `${stem}.ts`,
        `${stem}.tsx`,
        `${local}/index.ts`,
      ]) {
        if (await Bun.file(new URL(candidate, root)).exists())
          return packagePrimitives(candidate, componentRoot, seen);
      }
      return [];
    }),
  );
  return [...consumerPrimitivesFromImports(path, imports), ...inherited.flat()];
};

const packageEntries = await Promise.all(
  [
    ...new Bun.Glob("packages/*/src/components/*/description.en.md").scanSync({
      cwd,
      onlyFiles: true,
    }),
  ]
    .sort()
    .map(async (description) => {
      const directory = posix.dirname(description);
      const path = `${directory}/react.tsx`;
      const primitives = (await Bun.file(new URL(path, root)).exists())
        ? uniqueSorted(
            await packagePrimitives(path, posix.dirname(directory), new Set()),
          )
        : [];
      return [directory, primitives] as const;
    }),
);

const formatted = Bun.spawnSync({
  cmd: [process.execPath, "fmt", "--stdin-filepath=registry.json"],
  cwd,
  stdin: new TextEncoder().encode(
    JSON.stringify({ ...catalog.header, items: documentedItems }, null, 2),
  ),
  stderr: "inherit",
});
if (!formatted.success) process.exit(formatted.exitCode);

for (const [path, next] of [
  ["registry.json", formatted.stdout.toString()],
  [
    "src/lib/package-registry-primitives.generated.json",
    `${JSON.stringify(Object.fromEntries(packageEntries), null, 2)}\n`,
  ],
]) {
  const output = Bun.file(new URL(path, root));
  if ((await output.exists()) && (await output.text()) === next) continue;
  if (process.argv.includes("--check")) {
    console.error(`${path} is stale; run bun run registry:generate.`);
    process.exit(1);
  }
  await Bun.write(output, next);
}
