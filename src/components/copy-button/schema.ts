import { Schema } from "effect";

const MessageOverrides = Schema.Struct({
  copy: Schema.optional(Schema.String),
  copied: Schema.optional(Schema.String),
  copyFailed: Schema.optional(Schema.String),
}).annotate({ identifier: "CopyButtonMessageOverrides" });

export const CopyButtonTranslations = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(MessageOverrides),
);
export type CopyButtonMessages = Required<{
  [K in keyof typeof MessageOverrides.Type]: string;
}>;
export type CopyButtonMessageTranslations = typeof CopyButtonTranslations.Type;

export const copyButtonVariants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
  "link",
] as const;

export const ClipboardFailureCause = Schema.Redacted(Schema.Unknown, {
  disallowJsonEncode: true,
}).annotate({ identifier: "ClipboardFailureCause" });

export const CopyButtonModelProps = Schema.Struct({
  value: Schema.Redacted(Schema.String, { disallowJsonEncode: true }),
  disabled: Schema.optional(Schema.Boolean),
  resetDelay: Schema.optional(Schema.Finite),
}).annotate({ identifier: "CopyButtonModelProps" });

export const copyButtonSharedProps = Schema.Struct({
  ...CopyButtonModelProps.fields,
  valueDescription: Schema.optional(Schema.String),
  copyVariant: Schema.optional(Schema.Literals(["default", "sm", "large"])),
  variant: Schema.optional(Schema.Literals(copyButtonVariants)),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(CopyButtonTranslations),
}).annotate({ identifier: "CopyButtonSharedProps" });

export type CopyButtonSharedProps = typeof copyButtonSharedProps.Type;
