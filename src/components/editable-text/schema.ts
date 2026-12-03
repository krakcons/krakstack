import { Schema } from "effect";

const messageFields = {
  edit: Schema.String,
  save: Schema.String,
  cancel: Schema.String,
  empty: Schema.String,
  pending: Schema.String,
  error: Schema.String,
};
export const EditableTextMessagesSchema = Schema.Struct(messageFields).annotate(
  { identifier: "EditableTextMessages" },
);
const overrides = Schema.Struct({
  edit: Schema.optional(messageFields.edit),
  save: Schema.optional(messageFields.save),
  cancel: Schema.optional(messageFields.cancel),
  empty: Schema.optional(messageFields.empty),
  pending: Schema.optional(messageFields.pending),
  error: Schema.optional(messageFields.error),
});

export const EditableTextPropsSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  disabled: Schema.optional(Schema.Boolean),
  maxLength: Schema.optional(Schema.Int),
  className: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(Schema.String, Schema.UndefinedOr(overrides)),
  ),
}).annotate({ identifier: "EditableTextProps" });

export type EditableTextMessages = typeof EditableTextMessagesSchema.Type;
export type EditableTextSharedProps = typeof EditableTextPropsSchema.Type;
