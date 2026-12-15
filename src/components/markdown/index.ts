import { Schema } from "effect";
import { MarkdownTabsPropsSchema, type MarkdownContentProps } from "./schema";

export const markdownDefaultTab = "0";
export const markdownTabsOptions = {
  name: "MarkdownTabs",
  props: MarkdownTabsPropsSchema,
  model: Schema.String,
  message: Schema.String,
  restore: false,
} as const;

export const markdownTabsBehaviours = {
  init: () => markdownDefaultTab,
  update: (_: unknown, value: string) => value,
};

export const markdownSegments = ({
  html,
  codeBlocks,
}: Pick<MarkdownContentProps, "html" | "codeBlocks">) => {
  let remainingHtml = html;
  const segments: Array<{
    html: string;
    index: number;
    block?: MarkdownContentProps["codeBlocks"][number];
  }> = [];
  codeBlocks.forEach((block, index) => {
    const marker = `<markdown-code-block data-index="${index}"></markdown-code-block>`;
    const at = remainingHtml.indexOf(marker);
    if (at === -1) return;
    segments.push({ html: remainingHtml.slice(0, at), index, block });
    remainingHtml = remainingHtml.slice(at + marker.length);
  });
  segments.push({ html: remainingHtml, index: codeBlocks.length });
  return segments;
};
