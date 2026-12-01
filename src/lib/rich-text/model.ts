import { getSchema, getText, type JSONContent } from "@tiptap/core";
import { Schema } from "effect";
import { RichTextDocument, RichTextVariable } from "./schema";
import { richTextExtensions } from "./tiptap";

export const emptyRichText = (): JSONContent => ({
  type: "doc",
  content: [{ type: "paragraph" }],
});
export const richTextFromString = (text: string): JSONContent => ({
  type: "doc",
  content: text.split(/\r\n?|\n/).map((line) => ({
    type: "paragraph",
    content: line ? [{ type: "text", text: line }] : [],
  })),
});

/** Uses Tiptap's serializer, including native mention tokens for variables. */
export const richTextPlainText = (
  value: JSONContent,
  values?: Readonly<Record<string, string>>,
) => {
  const decoded = Schema.decodeSync(RichTextDocument)(value);
  const schema = getSchema(richTextExtensions());
  return getText(schema.nodeFromJSON(decoded), {
    blockSeparator: "\n",
    textSerializers: {
      mention: ({ node }) => {
        const key = Schema.decodeUnknownSync(RichTextVariable.fields.key)(
          node.attrs.id,
        );
        return values?.[key] ?? `{{${key}}}`;
      },
    },
  });
};
