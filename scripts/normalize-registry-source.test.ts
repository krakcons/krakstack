import { expect, it } from "@effect/vitest";
import { Schema } from "effect";
import { readFileSync } from "node:fs";

const RegistryItem = Schema.Struct({
  files: Schema.Array(
    Schema.Struct({
      path: Schema.String,
      target: Schema.String,
      content: Schema.String,
    }),
  ),
});

it("ships table boundary types without source-only plugin directives", () => {
  const item = Schema.decodeSync(Schema.fromJsonString(RegistryItem))(
    readFileSync("public/r/data-table.json", "utf8"),
  );
  const table = item.files.find(
    ({ path }) => path === "src/components/data-table/react/index.tsx",
  );
  if (!table) throw new Error("Missing table registry source");
  expect(table.target).toBe("components/data-table/react.tsx");
  expect(table.content).toContain('from "./schema"');
  for (const { content } of item.files) {
    expect(content).not.toMatch(
      /\/\/ oxlint-(?:disable(?:-next-line)?|enable) anti-slop\//,
    );
  }
  expect(table.content).toContain(
    "Cell value types are intentionally owned and narrowed by each consumer.",
  );
  expect(table.content).toContain('from "@/components/view-button/react"');
  expect(table.content).toContain('from "@/components/filter-button/react"');
});

it("ships an explicit React adapter import", () => {
  const item = Schema.decodeSync(Schema.fromJsonString(RegistryItem))(
    readFileSync("public/r/support-dialog.json", "utf8"),
  );
  expect(
    item.files.find(
      ({ path }) => path === "src/components/support/react/index.tsx",
    )?.content,
  ).toContain('from "@/lib/effect-ui-adapter/react.ts"');
});
