import { fileURLToPath } from "node:url";
import { Schema } from "effect";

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
const featurePaths = Array.from(
  new Bun.Glob("src/components/*/registry.json").scanSync({
    cwd,
    onlyFiles: true,
  }),
);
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
  names.add(name);
  orders.add(order);
  return item;
});

const formatted = Bun.spawnSync({
  cmd: [process.execPath, "fmt", "--stdin-filepath=registry.json"],
  cwd,
  stdin: new TextEncoder().encode(
    JSON.stringify({ ...catalog.header, items }, null, 2),
  ),
  stderr: "inherit",
});
if (!formatted.success) process.exit(formatted.exitCode);

const output = Bun.file(new URL("registry.json", root));
const next = formatted.stdout.toString();
if ((await output.exists()) && (await output.text()) === next) process.exit(0);
if (process.argv.includes("--check")) {
  console.error("registry.json is stale; run bun run registry:generate.");
  process.exit(1);
}
await Bun.write(output, next);
