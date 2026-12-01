import { expect, it } from "@effect/vitest";
import { Schema } from "effect";
import { readFileSync } from "node:fs";

const RegistryItem = Schema.Struct({
  files: Schema.Array(Schema.Struct({ content: Schema.String })),
});

it("ships table boundary types without source-only plugin directives", () => {
  const item = Schema.decodeSync(Schema.fromJsonString(RegistryItem))(
    readFileSync("public/r/data-table.json", "utf8"),
  );
  const table = item.files[0];
  if (!table) throw new Error("Missing table registry source");
  expect(table.content).not.toMatch(
    /\/\/ oxlint-(?:disable(?:-next-line)?|enable) anti-slop\//,
  );
  expect(table.content).toContain(
    "Cell value types are intentionally owned and narrowed by each consumer.",
  );
  expect(table.content).toContain(
    "DataTablePersistedUiStateSchema.fields.view",
  );
});
