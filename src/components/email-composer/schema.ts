import { Schema } from "effect";
import { RichTextEditorFields } from "@/components/rich-text-editor/schema";

export const EmailComposerPropsSchema = Schema.Struct({
  ...RichTextEditorFields,
  previewMessages: Schema.optional(
    Schema.Struct({
      preview: Schema.optional(Schema.String),
      text: Schema.optional(Schema.String),
      error: Schema.optional(Schema.String),
    }),
  ),
}).annotate({ identifier: "EmailComposerProps" });

export type EmailComposerSharedProps = typeof EmailComposerPropsSchema.Type;
