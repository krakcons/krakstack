import { expect, it } from "@effect/vitest";
import { Codegen, Schema, SchemaRepresentation } from "effect";
import { runtimeSchemaSource } from "./runtime-schema-source";

const generate = (name: string, schema: Schema.Top) => {
  const module = new Codegen.Module();
  const { representation, references } = SchemaRepresentation.toRepresentation(
    schema.annotate({ identifier: name }).ast,
  );
  module.addSchemas({ [name]: representation }, { references });
  return runtimeSchemaSource(module);
};

it("omits type aliases for non-recursive validators", () => {
  const output = generate(
    "LeafSchema",
    Schema.Struct({ value: Schema.String }),
  );
  expect(output).toContain("export const LeafSchema");
  expect(output).not.toContain("type LeafSchema");
});

it("retains the internal type used by a recursive validator", () => {
  type Tree = { readonly children: readonly Tree[] };
  const tree: Schema.Codec<Tree> = Schema.Struct({
    children: Schema.Array(Schema.suspend(() => tree)),
  }).annotate({ identifier: "TreeSchema" });
  const output = generate("TreeSchema", tree);
  const alias = output.match(
    /Schema\.suspend\(\(\): Schema\.Codec<(\w+)>/,
  )?.[1];
  expect(alias).toBeDefined();
  expect(output).toContain(`type ${alias} =`);
  expect(output).toContain("export const TreeSchema");
  expect(output).not.toContain("export type ");
});
