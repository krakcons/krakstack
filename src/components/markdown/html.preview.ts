import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { MarkdownContent } from "./html";
import { markdownPreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "MarkdownPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.figure.children(
      h.figcaption.children(m.home_nav_docs()),
      MarkdownContent(h, {
        props: { ...markdownPreviewProps, locale: getLocale() },
      }),
    ),
});
