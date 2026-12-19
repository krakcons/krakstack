import { Effect, Option, Schema, SchemaGetter, Struct } from "effect";
import { paginationClasses } from "./classes";

export const DEFAULT_PAGE_SIZE = 100;
export const PageIndex = Schema.Int.check(
  Schema.isGreaterThanOrEqualTo(0),
).annotate({ identifier: "PageIndex" });
export const PageSize = Schema.Int.check(
  Schema.isBetween({ minimum: 1, maximum: 100 }),
).annotate({ identifier: "PageSize" });

/** Request pagination with defaults omitted when encoded. */
export const PaginationSchema = Schema.Struct({
  page: Schema.optional(
    Schema.Union([Schema.Finite, Schema.FiniteFromString]).check(
      Schema.isInt(),
      Schema.isGreaterThanOrEqualTo(0),
    ),
  ).pipe(
    Schema.decodeTo(PageIndex, {
      decode: SchemaGetter.withDefault(Effect.succeed(0)),
      encode: SchemaGetter.transformOptional(
        Option.filter((page) => page !== 0),
      ),
    }),
  ),
  pageSize: Schema.optional(
    Schema.Union([Schema.Finite, Schema.FiniteFromString]).check(
      Schema.isInt(),
      Schema.isBetween({ minimum: 1, maximum: 100 }),
    ),
  ).pipe(
    Schema.decodeTo(PageSize, {
      decode: SchemaGetter.withDefault(Effect.succeed(DEFAULT_PAGE_SIZE)),
      encode: SchemaGetter.transformOptional(
        Option.filter((pageSize) => pageSize !== DEFAULT_PAGE_SIZE),
      ),
    }),
  ),
}).annotate({ identifier: "Pagination" });

export const PaginationMeta = Schema.Struct({
  page: Schema.Int,
  pageSize: Schema.Int,
  total: Schema.Int,
  pageCount: Schema.Int,
}).annotate({
  identifier: "PaginationMeta",
  title: "Pagination Metadata",
  description: "Pagination metadata returned with a paginated list response.",
  examples: [{ page: 0, pageSize: 20, total: 125, pageCount: 7 }],
});

export type PaginationMetaType = typeof PaginationMeta.Type;

export const PaginatedResponse = <A extends Schema.Top>(items: A) =>
  Schema.Struct({
    data: Schema.Array(items),
    meta: PaginationMeta,
  });

const Labels = Schema.Struct({
  pageSize: Schema.optional(Schema.String),
  goToFirstPage: Schema.optional(Schema.String),
  goToPreviousPage: Schema.optional(Schema.String),
  goToNextPage: Schema.optional(Schema.String),
  goToLastPage: Schema.optional(Schema.String),
}).annotate({ identifier: "PaginationLabelOverrides" });

const Translations = Schema.Record(Schema.String, Schema.UndefinedOr(Labels));
export type PaginationLabels = { [K in keyof typeof Labels.Type]-?: string };

const PaginationClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(paginationClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "PaginationClassesOverrides" });

export type PaginationClassesOverrides =
  typeof PaginationClassesOverridesSchema.Type;

export const PaginationPropsSchema = Schema.Struct({
  classes: Schema.optional(PaginationClassesOverridesSchema),
  className: Schema.optional(Schema.String),
  pageSizeContentClassName: Schema.optional(Schema.String),
  compact: Schema.optional(Schema.Boolean),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Translations),
  page: Schema.Int,
  pageCount: Schema.Int,
  pageSize: Schema.Int,
  pageSizes: Schema.optional(Schema.Array(Schema.Int)),
  selectedRows: Schema.optional(Schema.Int),
  showResults: Schema.optional(Schema.Boolean),
  totalRows: Schema.Int,
}).annotate({ identifier: "PaginationProps" });

export type PaginationSharedProps = typeof PaginationPropsSchema.Type;
