import { Schema, Struct } from "effect";
import { searchMenuClasses } from "./classes";

const text = Schema.optional(Schema.String);
const Messages = Schema.Struct({
  title: text,
  description: text,
  placeholder: text,
  inputPlaceholder: text,
  emptyMessage: text,
  loadingMessage: text,
  clearSearch: text,
});
const Translations = Schema.Record(Schema.String, Schema.UndefinedOr(Messages));
export type SearchMenuMessages = typeof Messages.Type;
export type SearchMenuMessageTranslations = typeof Translations.Type;
export const SearchMenuItemSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  description: text,
  keywords: Schema.optional(Schema.Array(Schema.String)),
  shortcut: text,
  disabled: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "SearchMenuItem" });
export type SearchMenuItem = typeof SearchMenuItemSchema.Type;
const Group = Schema.Struct({
  heading: Schema.String,
  items: Schema.Array(SearchMenuItemSchema),
});
export type SearchMenuGroup = typeof Group.Type;
const SearchMenuClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(searchMenuClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "SearchMenuClassesOverrides" });

export type SearchMenuClassesOverrides =
  typeof SearchMenuClassesOverridesSchema.Type;

export const SearchMenuPropsSchema = Schema.Struct({
  classes: Schema.optional(SearchMenuClassesOverridesSchema),
  title: text,
  description: text,
  placeholder: text,
  inputPlaceholder: text,
  emptyMessage: text,
  groups: Schema.Array(Group),
  locale: text,
  messages: Schema.optional(Translations),
  shortcutLabel: text,
  className: text,
  query: text,
  enableShortcut: Schema.optional(Schema.Boolean),
  shortcutScope: Schema.optional(Schema.Literals(["document", "trigger"])),
  open: Schema.optional(Schema.Boolean),
  shouldFilter: Schema.optional(Schema.Boolean),
  loading: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "SearchMenuProps" });
export type SearchMenuProps = typeof SearchMenuPropsSchema.Type;
