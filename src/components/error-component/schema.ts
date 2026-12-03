import { Schema, Struct } from "effect";
import { errorComponentClasses } from "./classes";

const Copy = {
  title: Schema.String,
  description: Schema.String,
  retry: Schema.String,
  home: Schema.String,
  copy: Schema.String,
  copied: Schema.String,
  copyFailed: Schema.String,
  details: Schema.String,
  errorLabel: Schema.String,
  messageLabel: Schema.String,
  pageLabel: Schema.String,
  timeLabel: Schema.String,
  languageLabel: Schema.String,
  appLabel: Schema.String,
  versionLabel: Schema.String,
  referenceLabel: Schema.String,
};
const Messages = Schema.Struct(Copy);
const Overrides = Schema.Record(
  Schema.Literals(Object.keys(Copy) as (keyof typeof Copy)[]),
  Schema.optionalKey(Schema.String),
);
const Translations = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(Overrides),
);
export type ErrorComponentMessages = typeof Messages.Type;
export type ErrorComponentMessageTranslations = typeof Translations.Type;

const ErrorComponentClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(errorComponentClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "ErrorComponentClassesOverrides" });

export type ErrorComponentClassesOverrides =
  typeof ErrorComponentClassesOverridesSchema.Type;

export const ErrorComponentSharedPropsSchema = Schema.Struct({
  classes: Schema.optional(ErrorComponentClassesOverridesSchema),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Translations),
  retryable: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  diagnostics: Schema.optional(
    Schema.Struct({
      app: Schema.optional(Schema.String),
      version: Schema.optional(Schema.String),
      reference: Schema.optional(Schema.String),
    }),
  ),
}).annotate({ identifier: "ErrorComponentSharedProps" });
export type ErrorComponentSharedProps =
  typeof ErrorComponentSharedPropsSchema.Type;

export const ErrorComponentHtmlPropsSchema = Schema.Struct({
  ...ErrorComponentSharedPropsSchema.fields,
  error: Schema.optional(
    Schema.Struct({
      name: Schema.optional(Schema.String),
      message: Schema.optional(Schema.String),
    }),
  ),
  pathname: Schema.String,
  homeHref: Schema.optional(Schema.String),
}).annotate({ identifier: "ErrorComponentHtmlProps" });
