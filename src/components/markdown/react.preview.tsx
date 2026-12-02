import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { MarkdownContent } from "./react";

const codeBlocks = [{ code: "const answer = 42;", language: "ts" }];
const html = `<markdown-code-block data-index="0"></markdown-code-block>`;

export const Preview = () => (
  <figure>
    <figcaption>{m.home_nav_docs()}</figcaption>
    <MarkdownContent html={html} codeBlocks={codeBlocks} locale={getLocale()} />
  </figure>
);
