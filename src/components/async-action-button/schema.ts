import { Schema, Struct } from "effect";
import { asyncActionButtonClasses } from "./classes";

const Overrides = Schema.Struct({
  pending: Schema.optional(Schema.String),
  success: Schema.optional(Schema.String),
  retry: Schema.optional(Schema.String),
  error: Schema.optional(Schema.String),
}).annotate({ identifier: "AsyncActionButtonMessageOverrides" });
const Translations = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(Overrides),
);
export type AsyncActionButtonTranslations = typeof Translations.Type;

export const AsyncActionButtonModelProps = Schema.Struct({
  disabled: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "AsyncActionButtonModelProps" });

const AsyncActionButtonClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(asyncActionButtonClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "AsyncActionButtonClassesOverrides" });

export type AsyncActionButtonClassesOverrides =
  typeof AsyncActionButtonClassesOverridesSchema.Type;

export const AsyncActionButtonPropsSchema = Schema.Struct({
  classes: Schema.optional(AsyncActionButtonClassesOverridesSchema),
  ...AsyncActionButtonModelProps.fields,
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Translations),
  className: Schema.optional(Schema.String),
  containerClassName: Schema.optional(Schema.String),
}).annotate({ identifier: "AsyncActionButtonSharedProps" });

export type AsyncActionButtonSharedProps =
  typeof AsyncActionButtonPropsSchema.Type;
