import { Schema } from "effect";
import type { Markdown } from "effect/ui/html";
import { MarkdownTabsPropsSchema, type MarkdownContentProps } from "./schema";

export const markdownUrl = (value: string, image = false) =>
  value.startsWith("/") ||
  value.startsWith("#") ||
  value.startsWith("https://") ||
  value.startsWith("http://") ||
  (!image && value.startsWith("mailto:"))
    ? value
    : image
      ? ""
      : "#";

export const markdownInlineText = (
  nodes: ReadonlyArray<Markdown.Inline>,
  search = false,
): string =>
  nodes
    .map((node) => {
      switch (node._tag) {
        case "Text":
          return node.value;
        case "InlineCode":
          return search ? `${node.value} ` : node.value;
        case "HardBreak":
          return " ";
        case "Image":
          return search ? `${node.alt} ` : node.alt;
        default:
          return markdownInlineText(node.content, search);
      }
    })
    .join("");

export const markdownHeadingIds = () => {
  const slugs = new Map<string, number>();
  return (text: string) => {
    const slug = text
      .replace(/[A-Z]/g, (letter) => letter.toLowerCase())
      .replace(/[^a-z0-9\t\n\f\r -]/g, "")
      .replace(/[\t\n\f\r -]+/g, "-")
      .replace(/^-|-$/g, "");
    const count = slugs.get(slug) ?? 0;
    slugs.set(slug, count + 1);
    return count ? `${slug}-${count}` : slug;
  };
};

export const markdownListIsLoose = ({ items }: Markdown.List) =>
  items.some(
    ({ blocks }) =>
      blocks.filter(({ _tag }) => _tag === "Paragraph").length > 1,
  );

export const walkMarkdownBlocks = (
  blocks: ReadonlyArray<Markdown.Block>,
  visit: (block: Markdown.Block) => void,
): void => {
  for (const block of blocks) {
    visit(block);
    if (block._tag === "Blockquote") walkMarkdownBlocks(block.blocks, visit);
    if (block._tag === "List") {
      for (const item of block.items) walkMarkdownBlocks(item.blocks, visit);
    }
  }
};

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
  update: (
    _context: { readonly props: typeof MarkdownTabsPropsSchema.Type },
    value: string,
  ) => value,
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
