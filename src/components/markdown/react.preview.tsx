import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { MarkdownContent } from "./react";
import { markdownPreviewProps } from "./index.preview";

export const Preview = () => (
  <figure>
    <figcaption>{m.home_nav_docs()}</figcaption>
    <MarkdownContent {...markdownPreviewProps} locale={getLocale()} />
  </figure>
);
