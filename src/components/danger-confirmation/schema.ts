import { Schema, Struct } from "effect";
import { dangerConfirmationClasses } from "./classes";

const MessageOverrides = Schema.Struct({
  confirm: Schema.optionalKey(Schema.String),
  cancel: Schema.optionalKey(Schema.String),
  typeToConfirm: Schema.optionalKey(Schema.String),
  pending: Schema.optionalKey(Schema.String),
  error: Schema.optionalKey(Schema.String),
}).annotate({ identifier: "DangerConfirmationMessageOverrides" });

const DangerConfirmationClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(dangerConfirmationClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "DangerConfirmationClassesOverrides" });

export type DangerConfirmationClassesOverrides =
  typeof DangerConfirmationClassesOverridesSchema.Type;

export const DangerConfirmationSharedProps = Schema.Struct({
  classes: Schema.optional(DangerConfirmationClassesOverridesSchema),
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
