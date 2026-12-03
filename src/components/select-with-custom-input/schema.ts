import { Schema } from "effect";

export const SelectWithCustomInputOptionSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  disabled: Schema.optional(Schema.Boolean),
  input: Schema.optional(
    Schema.Struct({
      label: Schema.String,
      placeholder: Schema.optional(Schema.String),
      required: Schema.optional(Schema.Boolean),
      maxLength: Schema.optional(Schema.Int),
    }),
  ),
}).annotate({ identifier: "SelectWithCustomInputOption" });

export const SelectWithCustomInputValueSchema = Schema.Struct({
  option: Schema.String,
  customValue: Schema.optional(Schema.String),
}).annotate({ identifier: "SelectWithCustomInputValue" });

export const SelectWithCustomInputPropsSchema = Schema.Struct({
  label: Schema.String,
  options: Schema.Array(SelectWithCustomInputOptionSchema),
  value: Schema.NullOr(SelectWithCustomInputValueSchema),
  name: Schema.optional(Schema.String),
  customName: Schema.optional(Schema.String),
  required: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  readOnly: Schema.optional(Schema.Boolean),
  placeholder: Schema.optional(Schema.String),
  description: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  className: Schema.optional(Schema.String),
  triggerClassName: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
  inputClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "SelectWithCustomInputProps" });

export type SelectWithCustomInputSharedProps =
  typeof SelectWithCustomInputPropsSchema.Type;
export type SelectWithCustomInputOption =
  typeof SelectWithCustomInputOptionSchema.Type;
export type SelectWithCustomInputValue =
  typeof SelectWithCustomInputValueSchema.Type;
