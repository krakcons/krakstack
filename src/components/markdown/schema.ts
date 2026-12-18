import { Schema } from "effect";
import { Markdown } from "effect/ui/html";
import { CodeBlockMessageTranslationsSchema } from "../code-block/schema";

const MarkdownCode = Schema.Struct({
  code: Schema.String,
  language: Schema.String,
}).annotate({ identifier: "MarkdownCode" });

export const MarkdownDocument = Schema.String.annotate({
  identifier: "MarkdownDocument",
});
const MarkdownDocumentJson = Schema.fromJsonString(Markdown.Document);
export const encodeMarkdownDocument = Schema.encodeSync(MarkdownDocumentJson);
export const decodeMarkdownDocument: (json: string) => Markdown.Document =
  Schema.decodeSync(MarkdownDocumentJson);

export const MarkdownInstallationMethod = Schema.Literals([
  "package",
  "command",
]).annotate({ identifier: "MarkdownInstallationMethod" });

const MarkdownTabAttributes = Schema.Struct({
  label: Schema.NonEmptyString,
  preview: Schema.optionalKey(Schema.NonEmptyString),
  platform: Schema.optionalKey(Schema.NonEmptyString),
  platformLabel: Schema.optionalKey(Schema.NonEmptyString),
  installation: Schema.optionalKey(MarkdownInstallationMethod),
}).annotate({ identifier: "MarkdownTabAttributes" });

export const MarkdownTabIslands = {
  Tabs: Schema.Struct({}).annotate({ identifier: "MarkdownTabsAttributes" }),
  Tab: MarkdownTabAttributes,
};

export const MarkdownTabsSource = Schema.NonEmptyArray(
  MarkdownTabAttributes.mapFields((fields) => ({
    ...fields,
    markdown: Schema.String,
  })),
).annotate({ identifier: "MarkdownTabsSource" });

export const MarkdownTab = MarkdownTabAttributes.mapFields((fields) => ({
  ...fields,
  html: Schema.String,
  document: Schema.optionalKey(MarkdownDocument),
  codeBlocks: Schema.Array(MarkdownCode),
})).annotate({ identifier: "MarkdownTab" });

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

const MarkdownHtmlCodeBlock = MarkdownCodeBlock.check(
  Schema.makeFilter(({ tabs }) =>
    !tabs || tabs.every(({ document }) => document !== undefined)
      ? undefined
      : "Every Effect UI tab requires a compiled Markdown document.",
  ),
);

export const MarkdownHtmlPropsSchema = MarkdownContentPropsSchema.mapFields(
  ({ html: _html, ...fields }) => ({
    ...fields,
    codeBlocks: Schema.Array(MarkdownHtmlCodeBlock),
    document: MarkdownDocument,
    headingIds: Schema.optionalKey(Schema.Array(Schema.String)),
  }),
).annotate({ identifier: "MarkdownHtmlProps" });

export const MarkdownTabsPropsSchema = Schema.Struct({
  tabs: Schema.NonEmptyArray(MarkdownTab),
  locale: MarkdownContentPropsSchema.fields.locale,
  messages: MarkdownContentPropsSchema.fields.messages,
}).annotate({ identifier: "MarkdownTabsProps" });
