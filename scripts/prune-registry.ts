import { BunRuntime, BunServices } from "@effect/platform-bun";
import { Effect, FileSystem, Path, Schema } from "effect";

const Item = Schema.Struct({ name: Schema.String });
const IndexJson = Schema.fromJsonString(
  Schema.Struct({ items: Schema.Array(Item) }),
);
const ItemJson = Schema.fromJsonString(Item);

BunRuntime.runMain(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const index = yield* Schema.decodeUnknownEffect(IndexJson)(
      yield* fs.readFileString("registry.json"),
    );
    const names = new Set(index.items.map(({ name }) => name));
    for (const file of yield* fs.glob([
      "public/r/*.json",
      "!public/r/*.json/",
    ])) {
      if (path.basename(file) === "registry.json") continue;
      const item = yield* Schema.decodeUnknownEffect(ItemJson)(
        yield* fs.readFileString(file),
      );
      if (!names.has(item.name)) yield* fs.remove(file);
    }
  }).pipe(Effect.provide(BunServices.layer)),
);
