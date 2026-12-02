import { Schema } from "effect";

const Variant = Schema.Literals(["centered", "inline"]);
const MessageOverrides = Schema.Struct({
  loading: Schema.optional(Schema.String),
}).annotate({ identifier: "LoadingMessageOverrides" });
const Translations = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(MessageOverrides),
);

export const LoadingPropsSchema = Schema.Struct({
  className: Schema.optional(Schema.String),
  label: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Translations),
  variant: Schema.optional(Variant),
}).annotate({ identifier: "LoadingProps" });

export type LoadingProps = typeof LoadingPropsSchema.Type;
export type LoadingVariant = typeof Variant.Type;
export type LoadingMessageTranslations = typeof Translations.Type;
