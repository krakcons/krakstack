import { Schema, Struct } from "effect";
import { editingLocaleSwitcherClasses } from "./classes";

const Messages = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(Schema.String),
);
const Translations = Schema.Record(Schema.String, Schema.UndefinedOr(Messages));
export type EditingLocaleSwitcherMessages = typeof Messages.Type;
export type EditingLocaleSwitcherMessageTranslations = typeof Translations.Type;
const EditingLocaleSwitcherClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(editingLocaleSwitcherClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "EditingLocaleSwitcherClassesOverrides" });

export type EditingLocaleSwitcherClassesOverrides =
  typeof EditingLocaleSwitcherClassesOverridesSchema.Type;

export const EditingLocaleSwitcherPropsSchema = Schema.Struct({
  classes: Schema.optional(EditingLocaleSwitcherClassesOverridesSchema),
  locale: Schema.optional(Schema.String),
  locales: Schema.optional(Schema.Array(Schema.String)),
  messages: Schema.optional(Translations),
  value: Schema.String,
}).annotate({ identifier: "EditingLocaleSwitcherProps" });
export type EditingLocaleSwitcherProps =
  typeof EditingLocaleSwitcherPropsSchema.Type;
