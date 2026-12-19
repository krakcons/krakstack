import { Schema } from "effect";

export const ExportFormat = Schema.Literals(["csv", "json"]).annotate({
  identifier: "ExportFormat",
});
export type ExportFormat = typeof ExportFormat.Type;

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
