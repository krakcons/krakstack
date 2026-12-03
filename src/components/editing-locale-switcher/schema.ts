import { Schema } from "effect";

const Messages = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(Schema.String),
);
const Translations = Schema.Record(Schema.String, Schema.UndefinedOr(Messages));
export type EditingLocaleSwitcherMessages = typeof Messages.Type;
export type EditingLocaleSwitcherMessageTranslations = typeof Translations.Type;
export const EditingLocaleSwitcherPropsSchema = Schema.Struct({
  locale: Schema.optional(Schema.String),
  locales: Schema.optional(Schema.Array(Schema.String)),
  messages: Schema.optional(Translations),
  value: Schema.String,
}).annotate({ identifier: "EditingLocaleSwitcherProps" });
export type EditingLocaleSwitcherProps =
  typeof EditingLocaleSwitcherPropsSchema.Type;
