import { Schema } from "effect";
const Messages = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(Schema.String),
);
const Translations = Schema.Record(Schema.String, Schema.UndefinedOr(Messages));
export type LocaleSwitcherMessages = typeof Messages.Type;
export type LocaleSwitcherMessageTranslations = typeof Translations.Type;
export const LocaleSwitcherPropsSchema = Schema.Struct({
  locale: Schema.optional(Schema.String),
  locales: Schema.optional(Schema.Array(Schema.String)),
  messages: Schema.optional(Translations),
}).annotate({ identifier: "LocaleSwitcherProps" });
export type LocaleSwitcherProps = typeof LocaleSwitcherPropsSchema.Type;
