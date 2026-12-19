import { Schema } from "effect";

export const documentExportFormats = ["pdf", "xlsx"] as const;
export const ExportFormat = Schema.Literals([
  "csv",
  "json",
  ...documentExportFormats,
]).annotate({
  identifier: "ExportFormat",
});
export type ExportFormat = typeof ExportFormat.Type;

export const DocumentExportFormat = Schema.Literals(
  documentExportFormats,
).annotate({
  identifier: "DocumentExportFormat",
});
export type DocumentExportFormat = typeof DocumentExportFormat.Type;

export const ExportCell = Schema.NullOr(
  Schema.Union([Schema.String, Schema.Number, Schema.Boolean]),
).annotate({ identifier: "ExportCell" });
export const TabularExport = Schema.Struct({
  headers: Schema.Array(Schema.String),
  rows: Schema.Array(Schema.Array(ExportCell)),
}).annotate({ identifier: "TabularExport" });
export type TabularExport = typeof TabularExport.Type;

const ExportAction = Schema.Struct({
  id: Schema.NonEmptyString,
  label: Schema.String,
  format: Schema.optionalKey(ExportFormat),
  disabled: Schema.optional(Schema.Boolean),
  separatorBefore: Schema.optionalKey(Schema.Boolean),
}).annotate({ identifier: "ExportAction" });

const triggerFields = {
  pending: Schema.optional(Schema.Boolean),
  label: Schema.optionalKey(Schema.String),
  loadingLabel: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
  iconOnly: Schema.optionalKey(Schema.Boolean),
  hideLabelOnMobile: Schema.optionalKey(Schema.Boolean),
};

export const ExportMenuPropsSchema = Schema.Struct({
  ...triggerFields,
  actions: Schema.Array(ExportAction),
}).annotate({ identifier: "ExportMenuProps" });

export const ExportButtonPropsSchema = Schema.Struct({
  ...triggerFields,
  data: Schema.Json,
  fileName: Schema.optionalKey(Schema.NonEmptyString),
  formats: Schema.optionalKey(Schema.Array(ExportFormat)),
}).annotate({ identifier: "ExportButtonProps" });

export type ExportButtonProps = typeof ExportButtonPropsSchema.Type;
export type ExportMenuProps = typeof ExportMenuPropsSchema.Type;
export type ExportAction = typeof ExportAction.Type;
