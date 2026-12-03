import { Schema } from "effect";
import { CodeBlockMessageTranslationsSchema } from "@/components/code-block/schema";

export const MarkdownContentPropsSchema = Schema.Struct({
  classes: Schema.optional(
    Schema.Struct({
      root: Schema.optionalKey(Schema.String),
    }).annotate({ identifier: "MarkdownClassOverrides" }),
  ),
  className: Schema.optional(Schema.String),
  codeBlocks: Schema.Array(
    Schema.Struct({
      code: Schema.String,
      language: Schema.String,
    }),
  ),
  html: Schema.String,
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(CodeBlockMessageTranslationsSchema),
}).annotate({ identifier: "MarkdownContentProps" });

export type MarkdownContentProps = typeof MarkdownContentPropsSchema.Type;
