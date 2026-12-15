import { expect, it } from "@effect/vitest";
import { Schema, SchemaRepresentation } from "effect";
import { documentedSchemaTypes } from "./documented-schema-types";

it("documents nested properties without changing optionality or quoted keys", () => {
  const schema = Schema.Struct({
    items: Schema.Array(
      Schema.Struct({
        "retention-policy": Schema.optionalKey(
          Schema.String.annotate({
            description: "Retention window, e.g. 60d.",
          }),
        ),
        enabled: Schema.Boolean,
      }),
    ).annotateKey({ description: "Items to retain." }),
  }).annotate({ description: "Backup policy." });
  const module = documentedSchemaTypes();
  module.add(
    "Backup",
    SchemaRepresentation.toRepresentation(schema.ast),
    "Backup configuration.",
    "https://example.com/schema",
  );

  const output = module.print();
  expect(output).toContain("Backup policy.");
  expect(output).toMatch(/\/\*\* Items to retain\. \*\/\s+readonly items:/);
  expect(output).toMatch(
    /\/\*\* Retention window, e\.g\. 60d\. \*\/\s+readonly "retention-policy"\?: string/,
  );
  expect(output).toMatch(/readonly "?enabled"?: boolean/);
  expect(output).not.toContain("__krakstack_schema_property_doc_");
});
