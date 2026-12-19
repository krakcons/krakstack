import {
  Effect,
  Schema,
  SchemaIssue,
  SchemaTransformation,
  Struct,
} from "effect";

export type SortDirection = "asc" | "desc";

export interface SortState {
  id: string;
  desc: boolean;
}

export interface SortParam {
  id: string;
  direction: SortDirection;
}

const parseSortParam = (sort: string): SortParam | null => {
  const id = sort.startsWith("-") ? sort.slice(1) : sort;

  if (!id || id.includes(",") || id.includes(":")) {
    return null;
  }

  return { id, direction: sort.startsWith("-") ? "desc" : "asc" };
};

export const SortDirection = Schema.Union([
  Schema.Literal("asc"),
  Schema.Literal("desc"),
]).annotate({
  identifier: "SortDirection",
  title: "Sort Direction",
  description: "Sort direction for list query results.",
  examples: ["asc", "desc"],
});

export const SortParam = Schema.Struct({
  id: Schema.NonEmptyString,
  direction: SortDirection,
}).annotate({
  identifier: "SortParam",
  title: "Sort Parameter",
  description: "Decoded sort parameter with a field id and direction.",
  examples: [{ id: "publicName", direction: "asc" }],
});

export const SortParamFromString = Schema.String.pipe(
  Schema.decodeTo(
    SortParam,
    SchemaTransformation.transformEffect({
      decode: (sort) => {
        const sortParam = parseSortParam(sort);

        if (!sortParam) {
          return Effect.fail(
            new SchemaIssue.InvalidValue(
              { message: 'Expected sort in the format "field" or "-field"' },
              sort,
            ),
          );
        }

        return Effect.succeed(sortParam);
      },
      encode: (sort) =>
        Effect.succeed(sort.direction === "desc" ? `-${sort.id}` : sort.id),
    }),
  ),
  Schema.annotate({
    identifier: "SortParamFromString",
    title: "Sort Parameter From String",
    description:
      'URL encoded single sort parameter where descending fields are prefixed with "-".',
    examples: [{ id: "publicName", direction: "asc" }],
  }),
);

const SortParamsArray = Schema.Array(SortParam);

export const SortParamsFromString = Schema.String.pipe(
  Schema.decodeTo(
    SortParamsArray,
    SchemaTransformation.transformEffect<ReadonlyArray<SortParam>, string>({
      decode: (sort) => {
        if (sort === "") return Effect.succeed([]);
        const parts = sort.split(",");
        const sortParams: SortParam[] = [];

        for (const part of parts) {
          const sortParam = parseSortParam(part);

          if (!sortParam) {
            return Effect.fail(
              new SchemaIssue.InvalidValue(
                { message: 'Expected sort in the format "field,-otherField"' },
                sort,
              ),
            );
          }

          sortParams.push(sortParam);
        }

        return Effect.succeed(sortParams);
      },
      encode: (sort) =>
        Effect.succeed(
          sort
            .map((part) => Schema.encodeSync(SortParamFromString)(part))
            .join(","),
        ),
    }),
  ),
  Schema.annotate({
    identifier: "SortParamsFromString",
    title: "Sort Parameters From String",
    description:
      'URL encoded sort parameters where descending fields are prefixed with "-" and multiple fields are comma-separated.',
    examples: [
      [
        { id: "name", direction: "desc" },
        { id: "age", direction: "asc" },
      ],
    ],
  }),
);

export const SortParams = Schema.declare(Schema.is(SortParamsArray), {
  identifier: "SortParams",
  toCodec: () =>
    Schema.link<ReadonlyArray<SortParam>>()(
      SortParamsArray,
      SchemaTransformation.passthrough(),
    ),
  toCodecStringTree: () =>
    Schema.link<ReadonlyArray<SortParam>>()(
      SortParamsFromString,
      SchemaTransformation.passthrough(),
    ),
});

export const ViewSchema = Schema.Struct({
  view: Schema.NonEmptyString,
  sort: Schema.optional(SortParams),
  grouping: Schema.Array(Schema.String),
  visibility: Schema.Record(Schema.String, Schema.Boolean),
}).annotate({ identifier: "ViewSettings" });

export type ViewSettings = typeof ViewSchema.Type;

export const ViewAction = Schema.TaggedUnion({
  Layout: { view: ViewSchema.fields.view },
  Sort: {
    id: SortParam.fields.id,
    direction: Schema.NullOr(SortParam.fields.direction),
  },
  Group: { id: Schema.String },
  Visibility: { id: Schema.String, visible: Schema.Boolean },
  Reset: {},
}).annotate({ identifier: "ViewAction" });

export type ViewAction = typeof ViewAction.Type;

const Field = Schema.Struct({
  id: Schema.NonEmptyString,
  label: Schema.String,
}).annotate({ identifier: "ViewField" });

const ViewLabels = Schema.Struct({
  view: Schema.String,
  display: Schema.String,
  active: Schema.String,
  sortBy: Schema.String,
  sortAsc: Schema.String,
  sortDesc: Schema.String,
  sortClear: Schema.String,
  groupBy: Schema.String,
  visibleFields: Schema.String,
  reset: Schema.String,
}).annotate({ identifier: "ViewLabels" });

export const ViewButtonPropsSchema = Schema.Struct({
  value: ViewSchema,
  layouts: Schema.optionalKey(Schema.Array(Field)),
  sortFields: Schema.optionalKey(Schema.Array(Field)),
  groupFields: Schema.optionalKey(Schema.Array(Field)),
  visibleFields: Schema.optionalKey(Schema.Array(Field)),
  labels: Schema.optionalKey(
    ViewLabels.mapFields(Struct.map(Schema.optionalKey)),
  ),
  locale: Schema.optionalKey(Schema.String),
  inMenubar: Schema.optionalKey(Schema.Boolean),
  iconOnly: Schema.optionalKey(Schema.Boolean),
  hideLabelOnMobile: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "ViewButtonProps" });

export type ViewButtonProps = typeof ViewButtonPropsSchema.Type;
export type ViewLabels = typeof ViewLabels.Type;
