import { Schema } from "effect";

export const themes = ["light", "dark", "system"] as const;
export const ThemeSchema = Schema.Literals(themes).annotate({
  identifier: "Theme",
});
export type Theme = typeof ThemeSchema.Type;
const Messages = Schema.Struct({
  title: Schema.optional(Schema.String),
  light: Schema.optional(Schema.String),
  dark: Schema.optional(Schema.String),
  system: Schema.optional(Schema.String),
});
const Translations = Schema.Record(Schema.String, Schema.UndefinedOr(Messages));
export type ThemeSwitcherMessages = typeof Messages.Type;
export type ThemeSwitcherMessageTranslations = typeof Translations.Type;
export const ThemeSwitcherPropsSchema = Schema.Struct({
  className: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(Translations),
  options: Schema.optional(Schema.Array(ThemeSchema)),
  value: ThemeSchema,
}).annotate({ identifier: "ThemeSwitcherProps" });
export type ThemeSwitcherProps = typeof ThemeSwitcherPropsSchema.Type;
