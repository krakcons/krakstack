import { Array, Option, Result, Schema } from "effect";
import { Yaml } from "effect/encoding";
import { type Markdown, MarkdownParser } from "effect/ui/html";
import {
  MarkdownTabsSource,
  type MarkdownCodeBlock as CodeBlockSchema,
} from "./schema";

export type MarkdownCodeBlock = typeof CodeBlockSchema.Type;
const decodeTabs = Schema.decodeUnknownOption(MarkdownTabsSource);

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const safeUrl = (value: string, image = false) =>
  value.startsWith("/") ||
  value.startsWith("#") ||
  value.startsWith("https://") ||
  value.startsWith("http://") ||
  (!image && value.startsWith("mailto:"))
    ? value
    : image
      ? ""
      : "#";

const parse = (source: string) =>
  MarkdownParser.parseMarkdownLenient(source, { islands: {} });

const normalizeText = (text: string) => text.replace(/\s+/g, " ").trim();

const inlineText = (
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
          return inlineText(node.content, search);
      }
    })
    .join("");

const blockText = (
  blocks: ReadonlyArray<Markdown.Block>,
  includeCode: boolean,
): string =>
  blocks
    .map((block) => {
      switch (block._tag) {
        case "Heading":
        case "Paragraph":
          return inlineText(block.content, true);
        case "CodeBlock":
          return includeCode ? block.value : "";
        case "Blockquote":
          return blockText(block.blocks, includeCode);
        case "List":
          return block.items
            .map((item) => blockText(item.blocks, includeCode))
            .join(" ");
        case "Table":
          return [block.headerRow, ...block.bodyRows]
            .flatMap((row) =>
              row.cells.map((cell) => inlineText(cell.content, true)),
            )
            .join(" ");
        case "ThematicBreak":
        case "Island":
          return "";
      }
    })
    .join(" ");

export const markdownPlainText = (source: string, includeCode = false) =>
  normalizeText(blockText(parse(source).document.blocks, includeCode));

const titleAttribute = (title: Option.Option<string>) =>
  Option.isSome(title) && title.value
    ? ` title="${escapeHtml(title.value)}"`
    : "";

const renderInline = (nodes: ReadonlyArray<Markdown.Inline>): string =>
  nodes
    .map((node) => {
      switch (node._tag) {
        case "Text":
          return escapeHtml(node.value);
        case "InlineCode":
          return `<code data-inline-code>${escapeHtml(node.value)}</code>`;
        case "HardBreak":
          return "<br>";
        case "Emphasis":
          return `<em>${renderInline(node.content)}</em>`;
        case "Strong":
          return `<strong>${renderInline(node.content)}</strong>`;
        case "Strikethrough":
          return `<del>${renderInline(node.content)}</del>`;
        case "Link": {
          const href = safeUrl(node.url);
          const external = /^https?:\/\//.test(href)
            ? ' target="_blank" rel="noreferrer"'
            : "";
          return `<a href="${escapeHtml(href)}"${titleAttribute(node.title)}${external}>${renderInline(node.content)}</a>`;
        }
        case "Image": {
          const src = safeUrl(node.url, true);
          const alt = escapeHtml(node.alt);
          return src
            ? `<img src="${escapeHtml(src)}" alt="${alt}"${titleAttribute(node.title)}>`
            : alt;
        }
      }
    })
    .join("");

const headingSlug = (text: string) =>
  text
    .replace(/[A-Z]/g, (letter) => letter.toLowerCase())
    .replace(/[^a-z0-9\t\n\f\r -]/g, "")
    .replace(/[\t\n\f\r -]+/g, "-")
    .replace(/^-|-$/g, "");

type MarkdownHeading = {
  readonly id: string;
  readonly title: string;
  readonly depth: Markdown.HeadingLevel;
};

const compile = (source: string, allowTabs: boolean) => {
  const { document, problems } = parse(source);
  const codeBlocks: MarkdownCodeBlock[] = [];
  const headings: MarkdownHeading[] = [];
  const slugs = new Map<string, number>();

  const render = (blocks: ReadonlyArray<Markdown.Block>): string =>
    blocks.map(renderBlock).join("");

  const renderBlock = (block: Markdown.Block): string => {
    switch (block._tag) {
      case "Heading": {
        const text = inlineText(block.content);
        const slug = headingSlug(text);
        const count = slugs.get(slug) ?? 0;
        slugs.set(slug, count + 1);
        const id = count ? `${slug}-${count}` : slug;
        const depth = block.level;
        headings.push({ id, title: normalizeText(text), depth });
        const anchor =
          depth === 2 || depth === 3
            ? `<a href="#${id}" aria-hidden="true">#</a>`
            : "";
        return `<h${depth} id="${id}">${renderInline(block.content)}${anchor}</h${depth}>`;
      }
      case "Paragraph":
        return `<p>${renderInline(block.content)}</p>`;
      case "CodeBlock": {
        const index = codeBlocks.length;
        const code = block.value;
        const language = Option.getOrElse(block.language, () => "text");
        const yaml =
          allowTabs && language === "tabs" ? Yaml.parse(code) : undefined;
        const tabs =
          yaml && Result.isSuccess(yaml)
            ? decodeTabs(yaml.success)
            : Option.none();
        codeBlocks.push(
          Option.isSome(tabs)
            ? {
                code: "",
                language,
                tabs: Array.map(tabs.value, ({ markdown, ...tab }) => {
                  const { html, codeBlocks } = compile(markdown, false);
                  return { ...tab, html, codeBlocks };
                }),
              }
            : { code, language },
        );
        return `<markdown-code-block data-index="${index}"></markdown-code-block>`;
      }
      case "Blockquote":
        return `<blockquote>${render(block.blocks)}</blockquote>`;
      case "ThematicBreak":
        return "<hr>";
      case "List": {
        // The parser does not expose list tightness. Keep single-paragraph
        // items compact unless the list contains a multi-paragraph item.
        const loose = block.items.some(
          (item) =>
            item.blocks.filter((child) => child._tag === "Paragraph").length >
            1,
        );
        const items = block.items
          .map((item) => {
            const first = item.blocks[0];
            const compact =
              Option.isNone(item.checked) &&
              first?._tag === "Paragraph" &&
              first.content[0]?._tag === "Text"
                ? /^\[([xX ])\](?=\S)/.exec(first.content[0].value)
                : null;
            const checked =
              Option.getOrUndefined(item.checked) ??
              (compact ? compact[1] !== " " : undefined);
            const checkbox =
              checked === undefined
                ? ""
                : `<input type="checkbox" disabled${checked ? " checked" : ""}> `;
            const content = item.blocks
              .map((child, index) => {
                if (child._tag !== "Paragraph") return renderBlock(child);
                const [head, ...tail] = child.content;
                const body =
                  index === 0
                    ? checkbox +
                      (compact && head?._tag === "Text"
                        ? escapeHtml(head.value.slice(compact[0].length)) +
                          renderInline(tail)
                        : renderInline(child.content))
                    : renderInline(child.content);
                return loose ? `<p>${body}</p>` : body;
              })
              .join("");
            return `<li${checked === undefined ? "" : " data-markdown-task"}>${first?._tag === "Paragraph" ? "" : checkbox}${content}</li>`;
          })
          .join("");
        const start = Option.getOrUndefined(block.startNumber);
        return block.isOrdered
          ? `<ol${start !== undefined && start !== 1 ? ` start="${start}"` : ""}>${items}</ol>`
          : `<ul>${items}</ul>`;
      }
      case "Table": {
        const row = (value: Markdown.TableRow, tag: "th" | "td") =>
          `<tr>${value.cells
            .map((cell, index) => {
              const align = block.alignments[index];
              const attribute =
                align && align !== "None"
                  ? ` align="${align.toLowerCase()}"`
                  : "";
              return `<${tag}${attribute}>${renderInline(cell.content)}</${tag}>`;
            })
            .join("")}</tr>`;
        return `<div data-markdown-table><table><thead>${row(block.headerRow, "th")}</thead><tbody>${block.bodyRows.map((value) => row(value, "td")).join("")}</tbody></table></div>`;
      }
      case "Island":
        return "";
    }
  };

  const html = render(document.blocks);
  return { html, codeBlocks, source, headings, document, problems };
};

export const compileMarkdown = (source: string) => {
  const { html, codeBlocks } = compile(source, true);
  return { html, codeBlocks, source };
};

export const compileMarkdownDocument = (source: string) => {
  const { document, ...compiled } = compile(source, true);
  return {
    ...compiled,
    searchText: normalizeText(blockText(document.blocks, false)),
  };
};
