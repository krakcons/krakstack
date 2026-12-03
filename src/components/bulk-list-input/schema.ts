import { Schema, Struct } from "effect";
import { bulkListInputClasses } from "./classes";

export const BulkListFileOptionsSchema = Schema.Struct({
  accept: Schema.String,
  label: Schema.String,
  multiple: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "BulkListFileOptions" });

const BulkListInputClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(bulkListInputClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "BulkListInputClassesOverrides" });

export type BulkListInputClassesOverrides =
  typeof BulkListInputClassesOverridesSchema.Type;

export const BulkListInputPropsSchema = Schema.Struct({
  classes: Schema.optional(BulkListInputClassesOverridesSchema),
  value: Schema.String,
  label: Schema.optional(Schema.String),
  id: Schema.optional(Schema.String),
  name: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  required: Schema.optional(Schema.Boolean),
  rows: Schema.optional(Schema.Int),
  maxLength: Schema.optional(Schema.Int),
  placeholder: Schema.optional(Schema.String),
  spellCheck: Schema.optional(
    Schema.Union([Schema.Boolean, Schema.Literals(["true", "false"])]),
  ),
  className: Schema.optional(Schema.String),
  containerClassName: Schema.optional(Schema.String),
  files: Schema.optional(BulkListFileOptionsSchema),
}).annotate({ identifier: "BulkListInputProps" });

export type BulkListInputSharedProps = typeof BulkListInputPropsSchema.Type;
