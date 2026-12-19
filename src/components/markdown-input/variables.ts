import { Array } from "effect";
import type { Markdown } from "effect/ui/html";
import { markdownVariableToken } from "./schema";

/** Resolve template values as text after parsing. Code and link destinations are left literal. */
export const resolveMarkdownVariables = (
  document: Markdown.Document,
  values: Readonly<Record<string, string>>,
): Markdown.Document => {
  const inlines = (
    nodes: ReadonlyArray<Markdown.Inline>,
  ): ReadonlyArray<Markdown.Inline> =>
    nodes.map((node) => {
      switch (node._tag) {
        case "Text":
          return {
            ...node,
            value: node.value.replace(
              markdownVariableToken,
              (token, key: string) =>
                Object.hasOwn(values, key) ? (values[key] ?? token) : token,
            ),
          };
        case "Emphasis":
        case "Strong":
        case "Strikethrough":
        case "Link":
          return { ...node, content: inlines(node.content) };
        default:
          return node;
      }
    });
  const row = (value: Markdown.TableRow): Markdown.TableRow => ({
    ...value,
    cells: value.cells.map((cell) => ({
      ...cell,
      content: inlines(cell.content),
    })),
  });
  const blocks = (
    nodes: ReadonlyArray<Markdown.Block>,
  ): ReadonlyArray<Markdown.Block> =>
    nodes.map((node) => {
      switch (node._tag) {
        case "Heading":
        case "Paragraph":
          return { ...node, content: inlines(node.content) };
        case "Blockquote":
        case "Island":
          return { ...node, blocks: blocks(node.blocks) };
        case "List":
          return {
            ...node,
            items: Array.map(node.items, (item) => ({
              ...item,
              blocks: blocks(item.blocks),
            })),
          };
        case "Table":
          return {
            ...node,
            headerRow: row(node.headerRow),
            bodyRows: node.bodyRows.map(row),
          };
        default:
          return node;
      }
    });
  return { blocks: blocks(document.blocks) };
};
