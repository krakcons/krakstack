import { Schema } from "effect";
import type { JSONContent } from "@tiptap/core";

export const RichTextLink = Schema.String.check(
  Schema.isMaxLength(2000),
  Schema.makeFilter((value) => {
    if (/[\s\p{Cc}\\{}]/u.test(value)) return false;
    const url = URL.parse(value);
    return (
      url !== null &&
      ["https:", "mailto:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  }),
).annotate({ identifier: "RichTextLink" });

const attributes = Schema.Record(Schema.String, Schema.Json);
const variableKey = Schema.String.check(
  Schema.isPattern(/^[a-zA-Z][a-zA-Z0-9_.]{0,79}$/),
);
const mark = Schema.Struct({
  type: Schema.String,
  attrs: Schema.optional(attributes),
}).check(
  Schema.makeFilter(
    (value) =>
      value.type !== "link" || Schema.is(RichTextLink)(value.attrs?.href),
  ),
);

/** Validates Tiptap's own JSON shape. No KrakStack envelope or version field. */
export const TiptapNode: Schema.Codec<JSONContent> = Schema.Struct({
  type: Schema.String,
  attrs: Schema.optional(attributes),
  content: Schema.optional(
    Schema.mutable(Schema.Array(Schema.suspend(() => TiptapNode))),
  ),
  marks: Schema.optional(Schema.mutable(Schema.Array(mark))),
  text: Schema.optional(Schema.String),
})
  .check(
    Schema.makeFilter(
      (node) =>
        node.type !== "mention" || Schema.is(variableKey)(node.attrs?.id),
    ),
  )
  .annotate({ identifier: "TiptapNode" });

export const RichTextDocument = TiptapNode.check(
  Schema.makeFilter((node) => node.type === "doc"),
).annotate({ identifier: "TiptapDocument" });
export type RichTextDocument = JSONContent;

export const RichTextVariable = Schema.Struct({
  key: variableKey,
  label: Schema.String,
  type: Schema.Literals(["text", "url"]),
  sample: Schema.String,
}).annotate({ identifier: "RichTextVariable" });
export type RichTextVariable = typeof RichTextVariable.Type;
