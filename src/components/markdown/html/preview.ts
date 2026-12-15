import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { MarkdownContent } from "./.";
import { markdownPreviewProps } from "../index.preview";

export const Preview = Html.component({
  name: "MarkdownPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => MarkdownContent(h, { props: markdownPreviewProps(getLocale()) }),
});
