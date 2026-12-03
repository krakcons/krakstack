import { Schema } from "effect";

export const BulkListFileOptionsSchema = Schema.Struct({
  accept: Schema.String,
  label: Schema.String,
  multiple: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "BulkListFileOptions" });

export const BulkListInputPropsSchema = Schema.Struct({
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
