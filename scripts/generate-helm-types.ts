import {
  Codegen,
  Console,
  Effect,
  FileSystem,
  JsonSchema,
  Path,
  Schema,
  SchemaRepresentation,
  Stream,
} from "effect";
import { Yaml } from "effect/encoding";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import { helmTypeTargets } from "../src/lib/providers/helm-types";

const Crd = Schema.Struct({
  kind: Schema.Literal("CustomResourceDefinition"),
  spec: Schema.Struct({
    group: Schema.NonEmptyString,
    scope: Schema.Literals(["Namespaced", "Cluster"]),
    names: Schema.Struct({ kind: Schema.String }),
    versions: Schema.Array(
      Schema.Struct({
        name: Schema.String,
        served: Schema.Boolean,
        storage: Schema.Boolean,
        schema: Schema.Struct({
          openAPIV3Schema: Schema.Struct({
            properties: Schema.Record(Schema.String, Schema.JsonObject),
            required: Schema.optionalKey(Schema.Array(Schema.String)),
          }),
        }),
      }),
    ),
  }),
}).annotate({ identifier: "HelmCustomResourceDefinition" });
const isCrd = Schema.is(
  Schema.Struct({ kind: Schema.Literal("CustomResourceDefinition") }),
);
const isJsonObject = Schema.is(Schema.JsonObject);
const isString = Schema.is(Schema.String);
const isArray = Schema.is(Schema.Array(Schema.Json));
const isScalar = Schema.is(
  Schema.Union([Schema.String, Schema.Finite, Schema.Boolean, Schema.Null]),
);

const delegatedExtensions = (node: Schema.Json): string[] => {
  if (isArray(node)) return node.flatMap(delegatedExtensions);
  if (!isJsonObject(node)) return [];
  return Object.entries(node).flatMap(([key, value]) =>
    key.startsWith("x-kubernetes-") ? [key] : delegatedExtensions(value),
  );
};

type SchemaMode = "values" | "spec" | "status";

// Validate user input before Helm coalesces values or Kubernetes defaults a CRD.
// Status schemas describe observed data and keep the upstream required fields.
const normalize = (
  node: Schema.JsonObject,
  mode: SchemaMode,
  defaults?: Schema.Json,
): Schema.JsonObject => {
  const result = { ...node };
  const values = isJsonObject(defaults) ? defaults : undefined;
  const properties = isJsonObject(node.properties)
    ? node.properties
    : undefined;
  if (mode !== "status" && isArray(node.required)) {
    result.required = node.required.filter((key) => {
      if (!isString(key)) return true;
      if (mode === "values") return !values || !Object.hasOwn(values, key);
      const field = properties?.[key];
      return !isJsonObject(field) || field.default === undefined;
    });
  }
  if (properties) {
    result.properties = Object.fromEntries(
      Object.entries(properties).map(([key, child]) => [
        key,
        isJsonObject(child) ? normalize(child, mode, values?.[key]) : child,
      ]),
    );
  }
  for (const key of ["anyOf", "oneOf", "allOf"]) {
    const variants = node[key];
    if (isArray(variants)) {
      result[key] = variants.map((child) =>
        isJsonObject(child) ? normalize(child, mode, defaults) : child,
      );
    }
  }
  for (const key of ["items", "additionalProperties"]) {
    const child = node[key];
    if (isJsonObject(child)) result[key] = normalize(child, mode);
  }
  if (
    mode !== "values" &&
    node.type === "object" &&
    node.additionalProperties === undefined
  ) {
    result.additionalProperties =
      node["x-kubernetes-preserve-unknown-fields"] === true;
  }
  return result;
};

class GenerationError extends Schema.TaggedError<GenerationError>()(
  "HelmGenerationError",
  { message: Schema.String },
) {}

export const runCommand = Effect.fnUntraced(function* (
  [command, ...args]: readonly [string, ...string[]],
  stdin?: string,
) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  const child = yield* spawner.spawn(
    ChildProcess.make(command, args, {
      stdin:
        stdin === undefined ? "ignore" : Stream.encodeText(Stream.make(stdin)),
    }),
  );
  const collect = (stream: typeof child.stdout) =>
    Stream.decodeText(stream).pipe(
      Stream.runFold(
        () => "",
        (a, b) => a + b,
      ),
    );
  const [stdout, stderr, exitCode] = yield* Effect.all(
    [collect(child.stdout), collect(child.stderr), child.exitCode],
    { concurrency: "unbounded" },
  );
  if (exitCode !== 0)
    return yield* new GenerationError({
      message: `${[command, ...args].join(" ")} failed (exit ${exitCode}):\n${stderr}`,
    });
  return stdout;
}, Effect.scoped);

export const generateHelmTypes = Effect.fnUntraced(function* <E, R>({
  check,
  format,
}: {
  check: boolean;
  format: (path: string, source: string) => Effect.Effect<string, E, R>;
}) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* path.fromFileUrl(new URL("../", import.meta.url));
  const scratch = yield* fs.makeTempDirectoryScoped({ prefix: "helm-types-" });
  const stale: string[] = [];

  const writeGenerated = Effect.fnUntraced(function* (
    filename: string,
    declarations: string[],
  ) {
    const source = yield* format(filename, declarations.join("\n\n"));
    const output = path.join(root, filename);
    if (!check) {
      yield* fs.writeFileString(output, source);
    } else if (
      !(yield* fs.exists(output)) ||
      (yield* fs.readFileString(output)) !== source
    ) {
      stale.push(filename);
    }
  });

  for (const target of helmTypeTargets) {
    const schemaModule = new Codegen.Module();
    const schemaFile = `./${path.basename(target.schemas, ".ts")}`;
    const markdown = [
      "<!-- Generated by bun run helm:types. Do not edit. -->",
      "# Helm values and Kubernetes API reference",
      "Local schemas validate concrete values: required fields, scalar types, enums, and declared bounds and patterns. Spec schemas accept writable input before Kubernetes applies defaults. Helm still validates merged values; Kubernetes still enforces admission, CEL, and Kubernetes-specific rules. These schemas do not resolve Alchemy inputs.",
    ];
    const names = new Set<string>();
    const claim = (name: string) => {
      if (names.has(name))
        return Effect.fail(
          new GenerationError({
            message: `${target.resources}: duplicate binding ${name}`,
          }),
        );
      names.add(name);
      return Effect.void;
    };
    const declarations = [
      "// Generated by bun run helm:types. Do not edit.",
      `import type * as Schemas from ${JSON.stringify(schemaFile)};`,
    ];
    const addSchema = Effect.fnUntraced(function* (
      name: string,
      schema: Schema.JsonObject,
      mode: SchemaMode,
      origin: string,
      source: string,
      defaults?: Schema.Json,
    ) {
      const schemaName = `${name}Schema`;
      const normalized = normalize(schema, mode, defaults);
      yield* Effect.try({
        try: () => {
          const document =
            mode === "values"
              ? JsonSchema.fromSchemaDraft07(normalized)
              : JsonSchema.fromSchemaOpenApi3_0(normalized);
          const imported = SchemaRepresentation.fromJsonSchemaDocument(
            document,
            {
              patterns: "apply",
            },
          );
          const representation = SchemaRepresentation.toRepresentation(
            imported.annotate({ identifier: schemaName }).ast,
          );
          schemaModule.addSchemas(
            { [schemaName]: representation.representation },
            { references: representation.references },
          );
        },
        catch: (cause) =>
          new GenerationError({ message: `${origin} (${name}): ${cause}` }),
      });
      declarations.push(
        `/** ${origin}\n * @see ${source}\n */\nexport type ${name} = typeof Schemas.${schemaName}.Type;`,
      );
      markdown.push(
        `## \`${name}\``,
        `${origin} [Upstream source](${source}).`,
      );
      if (isString(schema.description)) markdown.push(schema.description);
      const extensions = [...new Set(delegatedExtensions(schema))].sort();
      if (extensions.length > 0) {
        markdown.push(
          `Kubernetes-specific extensions (not a substitute for server validation): ${extensions.map((key) => `\`${key}\``).join(", ")}.`,
        );
      }
      if (isJsonObject(normalized.properties)) {
        markdown.push(
          Object.entries(normalized.properties)
            .flatMap(([key, field]) => {
              if (!isJsonObject(field)) return [];
              const required =
                isArray(normalized.required) &&
                normalized.required.includes(key);
              const fallback =
                isJsonObject(defaults) && Object.hasOwn(defaults, key)
                  ? defaults[key]
                  : field.default;
              const details = [
                required ? "required" : "optional",
                ...(isString(field.type) ? [field.type] : []),
                ...(isArray(field.enum)
                  ? [
                      field.enum
                        .map((choice) => `\`${JSON.stringify(choice)}\``)
                        .join(", "),
                    ]
                  : []),
                ...(isScalar(fallback)
                  ? [`default: \`${JSON.stringify(fallback)}\``]
                  : fallback !== undefined
                    ? ["default supplied upstream"]
                    : []),
              ].join("; ");
              return [
                `- \`${key}\` (${details})${isString(field.description) ? ` — ${field.description.replace(/\s+/g, " ")}` : ""}`,
              ];
            })
            .join("\n"),
        );
      }
    });
    const typeFile = `./${path.basename(target.output, ".ts")}`;
    const bindings = [
      "// Generated by bun run helm:types. Do not edit.",
      `import * as Kubernetes from "@alchemy.run/kubernetes";
       import type { InputProps } from "alchemy";
       import type * as Types from ${JSON.stringify(typeFile)};`,
      `type ChartProps<Values> = InputProps<
         Omit<Kubernetes.HelmChartProps, "chart" | "repo" | "version" | "values"> & { values?: Values }
       >;` +
        (target.charts.some((chart) => chart.includeCrds)
          ? `
       type ManifestMetadata = NonNullable<Kubernetes.KubernetesManifest["metadata"]>;
       type ResourceProps<Spec, Metadata> = InputProps<{
         cluster: Kubernetes.ManifestProps["cluster"];
         metadata: Metadata;
         spec: Spec;
       }>;
       type NamedMetadata = ManifestMetadata & { name: string };`
          : ""),
    ];
    for (const chart of target.charts) {
      yield* claim(chart.binding);
      yield* runCommand([
        "helm",
        "pull",
        chart.chart,
        "--repo",
        chart.repo,
        "--version",
        chart.version,
        "--destination",
        scratch,
      ]);
      const archive = path.join(scratch, `${chart.chart}-${chart.version}.tgz`);
      const files = new Set(
        (yield* runCommand(["tar", "-tzf", archive])).trim().split("\n"),
      );
      const schemaPath = `${chart.chart}/values.schema.json`;
      const valuesPath = `${chart.chart}/values.yaml`;
      if (files.has(schemaPath)) {
        const schema = yield* Schema.decodeUnknownEffect(
          Schema.fromJsonString(Schema.JsonObject),
        )(yield* runCommand(["tar", "-xOzf", archive, schemaPath]));
        const valuesYaml = yield* runCommand([
          "tar",
          "-xOzf",
          archive,
          valuesPath,
        ]);
        const values = yield* Effect.fromResult(Yaml.parse(valuesYaml)).pipe(
          Effect.mapError(
            (error) =>
              new GenerationError({
                message: `${valuesPath}: ${error.message}`,
              }),
          ),
        );
        const defaults = yield* Schema.decodeUnknownEffect(Schema.Json)(values);
        yield* addSchema(
          chart.values,
          schema,
          "values",
          `Helm values for ${chart.chart} ${chart.version}.`,
          `${chart.source}/values.schema.json`,
          defaults,
        );
      } else if ("fallbackValuesSchema" in chart) {
        yield* addSchema(
          chart.values,
          chart.fallbackValuesSchema,
          "values",
          `Partial local schema for ${chart.chart} ${chart.version}. Other chart options are accepted without validation.`,
          `${chart.source}/values.yaml`,
        );
      } else {
        yield* Console.warn(
          `${chart.chart} ${chart.version} has no values.schema.json`,
        );
        yield* addSchema(
          chart.values,
          { type: "object" },
          "values",
          `${chart.chart} ${chart.version} does not publish a values schema.`,
          chart.source,
        );
      }
      bindings.push(
        `export const ${chart.binding}Version = ${JSON.stringify(chart.version)};
         export const ${chart.binding} = (id: string, props: ChartProps<Types.${chart.values}>) =>
           Kubernetes.HelmChart(id, {
             ...props,
             chart: ${JSON.stringify(chart.chart)},
             repo: ${JSON.stringify(chart.repo)},
             version: ${chart.binding}Version,
           });`,
      );
      if (!chart.includeCrds) continue;
      const rendered = yield* runCommand([
        "helm",
        "template",
        "typegen",
        archive,
        "--include-crds",
        "--no-hooks",
      ]);
      const manifests = yield* Effect.fromResult(Yaml.parseAll(rendered)).pipe(
        Effect.mapError(
          (error) =>
            new GenerationError({
              message: `${chart.chart} rendered YAML: ${error.message}`,
            }),
        ),
      );
      const documents: (typeof Crd.Type)[] = [];
      for (const document of manifests) {
        if (isCrd(document)) {
          documents.push(yield* Schema.decodeUnknownEffect(Crd)(document));
        }
      }
      const servedVersions = documents
        .flatMap(({ spec }) =>
          spec.versions
            .filter(({ served }) => served)
            .map(({ name, storage, schema }) => ({
              kind: spec.names.kind,
              name: storage
                ? spec.names.kind
                : `${spec.names.kind}${name[0]?.toUpperCase()}${name.slice(1)}`,
              apiVersion: `${spec.group}/${name}`,
              scope: spec.scope,
              properties: schema.openAPIV3Schema.properties ?? {},
              required: schema.openAPIV3Schema.required ?? [],
            })),
        )
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      if (!servedVersions.length)
        return yield* new GenerationError({
          message: `${chart.chart} ${chart.version} supplied no served CRDs`,
        });
      for (const entry of servedVersions) {
        yield* claim(entry.name);
        const { spec, status, ...fields } = entry.properties;
        const extraFields = Object.entries(fields).filter(
          ([key]) => !["apiVersion", "kind", "metadata"].includes(key),
        );
        const origin = `${entry.kind} (${entry.apiVersion}) from ${chart.chart} ${chart.version}.`;
        const identity = `apiVersion: ${JSON.stringify(entry.apiVersion)}, kind: ${JSON.stringify(entry.kind)}`;
        if (status) {
          const statusType = `${entry.name}Status`;
          yield* addSchema(
            statusType,
            status,
            "status",
            `Observed status of ${origin}`,
            chart.source,
          );
        }
        const metadata =
          entry.scope === "Namespaced"
            ? "NamedMetadata"
            : "NamedMetadata & { namespace?: never }";
        if (extraFields.length) {
          const fieldsType = `${entry.name}Fields`;
          yield* addSchema(
            fieldsType,
            {
              type: "object",
              properties: Object.fromEntries(extraFields),
              required: entry.required.filter((key) =>
                extraFields.some(([field]) => field === key),
              ),
            },
            "spec",
            `Writable top-level fields of ${origin}`,
            chart.source,
          );
          const specType = `${entry.name}Spec`;
          if (spec)
            yield* addSchema(specType, spec, "spec", origin, chart.source);
          bindings.push(
            `export const ${entry.name} = (id: string, { cluster, metadata, ${spec ? "spec, " : ""}fields }: InputProps<{
              cluster: Kubernetes.ManifestProps["cluster"];
              metadata: ${metadata};
              ${spec ? `spec: Types.${specType};` : ""}
              fields: InputProps<Types.${fieldsType}>;
            }, "fields">) =>
              Kubernetes.Manifest(id, {
                cluster,
                manifest: { ...fields, ${identity}, metadata${spec ? ", spec" : ""} },
              });`,
          );
          continue;
        }
        if (!spec) {
          const lookupProps =
            'Omit<Kubernetes.ManifestLookup, "apiVersion" | "kind">';
          const props =
            entry.scope === "Namespaced"
              ? lookupProps
              : `${lookupProps} & { namespace?: never }`;
          bindings.push(
            `/** Look up a ${entry.kind} reference. The CRD has no writable spec. */
             export const ${entry.name} = (props: InputProps<${props}>) =>
               Kubernetes.Manifest.lookup({ ...props, ${identity} });`,
          );
          continue;
        }
        const specType = `${entry.name}Spec`;
        yield* addSchema(specType, spec, "spec", origin, chart.source);
        bindings.push(
          `export const ${entry.name} = (id: string, { cluster, metadata, spec }: ResourceProps<Types.${specType}, ${metadata}>) =>
             Kubernetes.Manifest(id, {
               cluster,
                manifest: { ${identity}, metadata, spec },
             });`,
        );
      }
    }
    yield* writeGenerated(target.output, declarations);
    yield* writeGenerated(target.schemas, [
      "// Generated by bun run helm:types. Do not edit.",
      schemaModule.print(),
    ]);
    yield* writeGenerated(target.reference, markdown);
    yield* writeGenerated(target.resources, bindings);
  }
  if (stale.length > 0)
    return yield* new GenerationError({
      message: `${stale.join(", ")} out of date. Run bun run helm:types.`,
    });
}, Effect.scoped);
