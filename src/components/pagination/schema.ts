import { Schema, Struct } from "effect";
import { paginationClasses } from "./classes";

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
