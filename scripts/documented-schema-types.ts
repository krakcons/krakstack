import { Codegen, Schema, type SchemaRepresentation } from "effect";

const isString = Schema.is(Schema.String);
const markerPrefix = "__krakstack_schema_property_doc_";
const markerPattern =
  /(readonly )?"__krakstack_schema_property_doc_(\d+)__"(?=[?:])/g;

const descriptionOf = (
  annotations: Schema.Annotations.Annotations | undefined,
) => {
  const description = annotations?.description;
  return isString(description) ? description.trim() : undefined;
};

/**
 * Effect emits the type shape, but models descriptions as runtime annotations.
 * Give documented properties temporary keys in the type-only copy so we can
 * attach JSDoc at the emitted signatures without parsing or reimplementing types.
 */
export const documentedSchemaTypes = () => {
  const module = new Codegen.Module();
  const docs = new Map<Codegen.Binding, string>();
  const properties: { key: string; description: string }[] = [];

  return {
    add(
      name: string,
      { representation, references }: SchemaRepresentation.Document,
      summary: string,
      source: string,
    ) {
      const describe = (
        node: SchemaRepresentation.Representation,
      ): string | undefined => {
        const resolved =
          node._tag === "Reference" ? references[node.$ref] : node;
        return resolved && resolved._tag !== "Reference"
          ? descriptionOf(resolved.annotations)
          : undefined;
      };
      const visit = (
        node: SchemaRepresentation.Representation,
      ): SchemaRepresentation.Representation => {
        switch (node._tag) {
          case "Objects":
            return {
              ...node,
              propertySignatures: node.propertySignatures.map((property) => {
                const type = visit(property.type);
                if (typeof property.name !== "string")
                  return { ...property, type };
                if (property.name.startsWith(markerPrefix)) {
                  throw new Error(`Reserved property name: ${property.name}`);
                }
                const description =
                  descriptionOf(property.annotations) ||
                  describe(property.type);
                if (!description) return { ...property, type };
                const key = `${markerPrefix}${properties.length}__`;
                properties.push({
                  key: Codegen.propertyKey(property.name),
                  description,
                });
                return { ...property, name: key, type };
              }),
              indexSignatures: node.indexSignatures.map((signature) => ({
                ...signature,
                type: visit(signature.type),
              })),
            };
          case "Arrays":
            return {
              ...node,
              elements: node.elements.map((element) => ({
                ...element,
                type: visit(element.type),
              })),
              rest: node.rest.map(visit),
            };
          case "Union":
            return { ...node, types: node.types.map(visit) };
          case "Suspend":
            return { ...node, thunk: visit(node.thunk) };
          case "Declaration":
            return { ...node, typeParameters: node.typeParameters.map(visit) };
          case "TemplateLiteral":
            return { ...node, parts: node.parts.map(visit) };
          default:
            return node;
        }
      };
      const bindings = module.addSchemas(
        { [name]: visit(representation) },
        {
          typeOnly: true,
          references: Object.fromEntries(
            Object.entries(references).map(([key, value]) => [
              key,
              visit(value),
            ]),
          ),
        },
      );
      const binding = bindings.get(name);
      if (!binding || binding.name !== name) {
        throw new Error(`Could not emit public type ${name}`);
      }
      const description = describe(representation);
      docs.set(
        binding,
        Codegen.docComment([
          summary,
          ...(description ? ["", description] : []),
          `@see ${source}`,
        ]),
      );
    },
    print() {
      const { imports, declarations } = module.finalize();
      const emitted = new Set<number>();
      const declarationSource = declarations.flatMap(({ binding, fragments }) =>
        fragments.map((fragment) => {
          const output = (
            docs.has(binding) ? fragment : fragment.replace(/^export /, "")
          ).replace(markerPattern, (_, modifier = "", index: string) => {
            const id = Number(index);
            const property = properties[id];
            if (!property)
              throw new Error(`Invalid property documentation marker: ${id}`);
            emitted.add(id);
            return `\n${Codegen.docComment(property.description)}${modifier}${property.key}`;
          });
          return (docs.get(binding) ?? "") + output;
        }),
      );
      if (emitted.size !== properties.length) {
        throw new Error(
          "Effect Codegen did not emit all documented properties",
        );
      }
      return [
        imports
          .map((statement) =>
            statement.replace(/^import (?!type )/, "import type "),
          )
          .join("\n"),
        ...declarationSource,
      ]
        .filter(Boolean)
        .join("\n\n");
    },
  };
};
