import { Schema } from "effect";
import { CopyButtonTranslations } from "@/components/copy-button/schema";

export const CopyValueSecret = Schema.Redacted(Schema.String, {
  disallowJsonEncode: true,
});
const Overrides = Schema.Struct({
  show: Schema.optional(Schema.String),
  hide: Schema.optional(Schema.String),
  hidden: Schema.optional(Schema.String),
}).annotate({ identifier: "CopyValueMessageOverrides" });
export const CopyValueTranslations = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(Overrides),
);
export type CopyValueMessages = {
  [K in keyof typeof Overrides.Type]-?: string;
};

export const CopyValueModelProps = Schema.Struct({
  value: CopyValueSecret,
  secret: Schema.optional(Schema.Boolean),
  disabled: Schema.optional(Schema.Boolean),
  autoHideDelay: Schema.optional(Schema.Number),
}).annotate({ identifier: "CopyValueModelProps" });

export const CopyValuePropsSchema = Schema.Struct({
  ...CopyValueModelProps.fields,
  label: Schema.String,
  showLabel: Schema.optional(Schema.Boolean),
  copyable: Schema.optional(Schema.Boolean),
  variant: Schema.optional(Schema.Literals(["outline", "ghost"])),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(CopyValueTranslations),
  copyMessages: Schema.optional(CopyButtonTranslations),
  className: Schema.optional(Schema.String),
}).annotate({ identifier: "CopyValueHtmlProps" });

export type CopyValueSharedProps = typeof CopyValuePropsSchema.Type;
