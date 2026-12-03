import { Schema } from "effect";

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

export const AppSwitcherPropsSchema = Schema.Struct({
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
