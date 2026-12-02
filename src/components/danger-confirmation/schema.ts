import { Schema } from "effect";

const MessageOverrides = Schema.Struct({
  confirm: Schema.optionalKey(Schema.String),
  cancel: Schema.optionalKey(Schema.String),
  typeToConfirm: Schema.optionalKey(Schema.String),
  pending: Schema.optionalKey(Schema.String),
  error: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DangerConfirmationMessageOverrides" });

export const DangerConfirmationSharedProps = Schema.Struct({
  confirmation: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
  messages: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.UndefinedOr(MessageOverrides)),
  ),
  className: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DangerConfirmationSharedProps" });

export type DangerConfirmationSharedProps =
  typeof DangerConfirmationSharedProps.Type;

export const DangerConfirmationHtmlProps = Schema.Struct({
  ...DangerConfirmationSharedProps.fields,
  title: Schema.String,
  description: Schema.String,
  triggerLabel: Schema.String,
}).annotate({ identifier: "DangerConfirmationHtmlProps" });
