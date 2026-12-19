import { DateTime, Option, Schema, SchemaTransformation, Struct } from "effect";

export const TextFilterOperator = Schema.Literals([
  "contains",
  "equals",
  "startsWith",
  "endsWith",
]).annotate({ identifier: "TextFilterOperator" });

const FilterCalendarDate = Schema.String.check(
  Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/),
  Schema.makeFilter((value) =>
    Option.exists(
      DateTime.make(value),
      (date) => DateTime.formatIsoDateUtc(date) === value,
    ),
  ),
).annotate({ identifier: "FilterCalendarDate" });

export const ColumnFilter = Schema.Union([
  Schema.Struct({
    id: Schema.NonEmptyString,
    kind: Schema.Literal("text"),
    operator: TextFilterOperator,
    value: Schema.NonEmptyString,
  }),
  Schema.Struct({
    id: Schema.NonEmptyString,
    kind: Schema.Literal("number"),
    min: Schema.optional(Schema.Finite),
    max: Schema.optional(Schema.Finite),
  }).check(
    Schema.makeFilter(
      (range) =>
        (range.min !== undefined || range.max !== undefined) &&
        (range.min === undefined ||
          range.max === undefined ||
          range.min <= range.max),
    ),
  ),
  Schema.Struct({
    id: Schema.NonEmptyString,
    kind: Schema.Literal("date"),
    from: Schema.optional(FilterCalendarDate),
    to: Schema.optional(FilterCalendarDate),
  }).check(
    Schema.makeFilter(
      (range) =>
        (range.from !== undefined || range.to !== undefined) &&
        (range.from === undefined ||
          range.to === undefined ||
          range.from <= range.to),
    ),
  ),
  Schema.Struct({
    id: Schema.NonEmptyString,
    kind: Schema.Literal("boolean"),
    value: Schema.Boolean,
  }),
  Schema.Struct({
    id: Schema.NonEmptyString,
    kind: Schema.Literal("values"),
    values: Schema.NonEmptyArray(Schema.String),
  }),
]).annotate({ identifier: "ColumnFilter" });

export type ColumnFilter = typeof ColumnFilter.Type;
const ColumnFiltersArray = Schema.Array(ColumnFilter);

/** Structured in router/JSON state; schema-validated JSON in HTTP query strings. */
export const ColumnFilters = Schema.declare(Schema.is(ColumnFiltersArray), {
  identifier: "ColumnFilters",
  toCodec: () =>
    Schema.link<readonly ColumnFilter[]>()(
      ColumnFiltersArray,
      SchemaTransformation.passthrough(),
    ),
  toCodecStringTree: () =>
    Schema.link<readonly ColumnFilter[]>()(
      Schema.fromJsonString(ColumnFiltersArray),
      SchemaTransformation.passthrough(),
    ),
});

export const FilterSchema = Schema.Struct({
  globalFilter: Schema.optional(Schema.String),
  filters: Schema.optional(ColumnFilters),
}).annotate({ identifier: "ListFilters" });

const FilterOption = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  count: Schema.optional(Schema.Finite),
}).annotate({ identifier: "FilterOption" });

export const FilterField = Schema.Struct({
  id: Schema.NonEmptyString,
  label: Schema.String,
  kind: Schema.Literals(["text", "number", "date", "boolean", "values"]),
  trueLabel: Schema.optional(Schema.String),
  falseLabel: Schema.optional(Schema.String),
  options: Schema.optional(Schema.Array(FilterOption)),
}).annotate({ identifier: "FilterField" });

export type FilterField = typeof FilterField.Type;

const FilterLabels = Schema.Struct({
  filters: Schema.String,
  filtersClear: Schema.String,
  reset: Schema.optionalKey(Schema.String),
  filterApplied: Schema.String,
  filtersActive: Schema.optionalKey(Schema.String),
  filter: Schema.String,
  filterOperator: Schema.String,
  filterContains: Schema.String,
  filterEquals: Schema.String,
  filterStartsWith: Schema.String,
  filterEndsWith: Schema.String,
  filterValue: Schema.String,
  filterMin: Schema.String,
  filterMax: Schema.String,
  filterFrom: Schema.String,
  filterTo: Schema.String,
  filterTrue: Schema.String,
  filterFalse: Schema.String,
  filterApply: Schema.String,
  filterClear: Schema.String,
  filterInvalid: Schema.String,
  empty: Schema.String,
}).annotate({ identifier: "FilterLabels" });

export type FilterLabels = typeof FilterLabels.Type;

export const FilterButtonPropsSchema = Schema.Struct({
  fields: Schema.Array(FilterField),
  filters: Schema.Array(ColumnFilter),
  labels: Schema.optionalKey(
    FilterLabels.mapFields(Struct.map(Schema.optionalKey)),
  ),
  locale: Schema.optionalKey(Schema.String),
  inMenubar: Schema.optionalKey(Schema.Boolean),
  iconOnly: Schema.optionalKey(Schema.Boolean),
  hideLabelOnMobile: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "FilterButtonProps" });

export type FilterButtonProps = typeof FilterButtonPropsSchema.Type;

export const FilterDraftSchema = Schema.Struct({
  id: Schema.String,
  primary: Schema.String,
  secondary: Schema.String,
  operator: TextFilterOperator,
  values: Schema.Array(Schema.String),
}).annotate({ identifier: "FilterDraft" });
