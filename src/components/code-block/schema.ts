import { Predicate, Schema } from "effect";
import type { CopyButtonMessages } from "@/components/copy-button/schema";

const CodeDescription = Schema.declare<(language: string) => string>(
  (value): value is (language: string) => string => Predicate.isFunction(value),
);

export const CodeBlockMessageTranslationsSchema = Schema.Record(
  Schema.String,
  Schema.UndefinedOr(
    Schema.Struct({
      copy: Schema.optional(Schema.String),
      copied: Schema.optional(Schema.String),
      copyFailed: Schema.optional(Schema.String),
      codeDescription: Schema.optional(CodeDescription),
    }),
  ),
).annotate({ identifier: "CodeBlockMessageTranslations" });

export const CodeBlockPropsSchema = Schema.Struct({
  code: Schema.String,
  language: Schema.optional(Schema.String),
  locale: Schema.optional(Schema.String),
  messages: Schema.optional(CodeBlockMessageTranslationsSchema),
}).annotate({ identifier: "CodeBlockProps" });

export type CodeBlockProps = typeof CodeBlockPropsSchema.Type;
export type CodeBlockMessageTranslations =
  typeof CodeBlockMessageTranslationsSchema.Type;
export type CodeBlockMessages = CopyButtonMessages & {
  codeDescription: typeof CodeDescription.Type;
};
