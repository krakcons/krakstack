import { Schema } from "effect";
import { CodeBlockMessageTranslationsSchema } from "../code-block/schema";

const MarkdownCode = Schema.Struct({
  code: Schema.String,
  language: Schema.String,
}).annotate({ identifier: "MarkdownCode" });

export const MarkdownInstallationMethod = Schema.Literals([
  "package",
  "command",
]).annotate({ identifier: "MarkdownInstallationMethod" });

export const MarkdownTabsSource = Schema.NonEmptyArray(
  Schema.Struct({
    label: Schema.NonEmptyString,
    markdown: Schema.String,
    preview: Schema.optionalKey(Schema.NonEmptyString),
    platform: Schema.optionalKey(Schema.NonEmptyString),
    platformLabel: Schema.optionalKey(Schema.NonEmptyString),
    installation: Schema.optionalKey(MarkdownInstallationMethod),
  }),
).annotate({ identifier: "MarkdownTabsSource" });

export const MarkdownTab = Schema.Struct({
  label: Schema.NonEmptyString,
  preview: Schema.optionalKey(Schema.NonEmptyString),
  platform: Schema.optionalKey(Schema.NonEmptyString),
  platformLabel: Schema.optionalKey(Schema.NonEmptyString),
  installation: Schema.optionalKey(MarkdownInstallationMethod),
  html: Schema.String,
  codeBlocks: Schema.Array(MarkdownCode),
}).annotate({ identifier: "MarkdownTab" });

export const MarkdownCodeBlock = MarkdownCode.mapFields((fields) => ({
  ...fields,
  tabs: Schema.optionalKey(Schema.NonEmptyArray(MarkdownTab)),
})).annotate({ identifier: "MarkdownCodeBlock" });

export const MarkdownContentPropsSchema = Schema.Struct({
  classes: Schema.optional(
    Schema.Struct({
      root: Schema.optionalKey(Schema.String),
    }).annotate({ identifier: "MarkdownClassOverrides" }),
  ),
  className: Schema.optional(Schema.String),
  codeBlocks: Schema.Array(MarkdownCodeBlock),
  html: Schema.String,
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(CodeBlockMessageTranslationsSchema),
}).annotate({ identifier: "MarkdownContentProps" });

export type MarkdownContentProps = typeof MarkdownContentPropsSchema.Type;

export const MarkdownTabsPropsSchema = Schema.Struct({
  tabs: Schema.NonEmptyArray(MarkdownTab),
  locale: MarkdownContentPropsSchema.fields.locale,
  messages: MarkdownContentPropsSchema.fields.messages,
}).annotate({ identifier: "MarkdownTabsProps" });
