import { getLocale } from "@/paraglide/runtime";
import { MarkdownContent } from "./.";
import { markdownPreviewProps } from "../index.preview";

export const Preview = () => (
  <MarkdownContent {...markdownPreviewProps(getLocale())} />
);
