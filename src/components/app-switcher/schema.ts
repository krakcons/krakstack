import { Schema, Struct } from "effect";
import { appSwitcherClasses } from "./classes";

export const AppSwitcherItemSchema = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  href: Schema.String,
  description: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
}).annotate({ identifier: "AppSwitcherItem" });
export type AppSwitcherSharedItem = typeof AppSwitcherItemSchema.Type;

const Messages = Schema.Struct({
  label: Schema.String,
  current: Schema.String,
  empty: Schema.String,
});
export type AppSwitcherMessages = typeof Messages.Type;

const AppSwitcherClassesOverridesSchema = Schema.Record(
  Schema.Literals(Struct.keys(appSwitcherClasses)),
  Schema.optionalKey(Schema.String),
).annotate({ identifier: "AppSwitcherClassesOverrides" });

export type AppSwitcherClassesOverrides =
  typeof AppSwitcherClassesOverridesSchema.Type;

export const AppSwitcherPropsSchema = Schema.Struct({
  classes: Schema.optional(AppSwitcherClassesOverridesSchema),
  items: Schema.Array(AppSwitcherItemSchema),
  currentApp: Schema.optional(Schema.String),
  disabled: Schema.optional(Schema.Boolean),
  className: Schema.optional(Schema.String),
  contentClassName: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(
    Schema.Record(
      Schema.String,
      Schema.UndefinedOr(
        Messages.mapFields((fields) => ({
          label: Schema.optional(fields.label),
          current: Schema.optional(fields.current),
          empty: Schema.optional(fields.empty),
        })),
      ),
    ),
  ),
}).annotate({ identifier: "AppSwitcherProps" });
export type AppSwitcherProps = typeof AppSwitcherPropsSchema.Type;
