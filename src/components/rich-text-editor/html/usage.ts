import { Html } from "effect/ui/html";
import {
  RichTextEditor,
  RichTextEditorEvents,
  RichTextEditorPropsSchema,
} from "@krak-stack/registry/rich-text-editor/html";

export const ArticleEditor = Html.component({
  name: "ArticleEditor",
  model: RichTextEditorPropsSchema.fields.value,
  message: RichTextEditorEvents,
}).make({
  init: () => ({ type: "doc", content: [{ type: "paragraph" }] }),
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) =>
    RichTextEditor(h, {
      props: { value, label: "Article body" },
      onEmit: { Changed: RichTextEditorEvents.Changed },
    }),
});
