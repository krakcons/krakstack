import { Array, Option, Result, Schema } from "effect";
import { Yaml } from "effect/encoding";
import { type Markdown, MarkdownParser } from "effect/ui/html";
import {
  markdownHeadingIds,
  markdownInlineText,
  markdownListIsLoose,
  markdownUrl,
} from "./index";
import {
  encodeMarkdownDocument,
  MarkdownTabIslands,
  MarkdownTabsSource,
  type MarkdownCodeBlock as CodeBlockSchema,
} from "./schema";

export type MarkdownCodeBlock = typeof CodeBlockSchema.Type;
const decodeTabs = Schema.decodeUnknownOption(MarkdownTabsSource);
const decodeTab = Schema.decodeUnknownOption(MarkdownTabIslands.Tab);

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const parse = (source: string) =>
  MarkdownParser.parseMarkdownLenient(source, {
    islands: MarkdownTabIslands,
    inlineIslands: {},
  });

const normalizeText = (text: string) => text.replace(/\s+/g, " ").trim();

const blockText = (
  blocks: ReadonlyArray<Markdown.Block>,
  includeCode: boolean,
): string =>
  blocks
    .map((block) => {
      switch (block._tag) {
        case "Heading":
        case "Paragraph":
          return markdownInlineText(block.content, true);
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
              row.cells.map((cell) => markdownInlineText(cell.content, true)),
            )
            .join(" ");
        case "Island":
          return blockText(block.blocks, includeCode);
        case "ThematicBreak":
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
          const href = markdownUrl(node.url);
          const external = /^https?:\/\//.test(href)
            ? ' target="_blank" rel="noreferrer"'
            : "";
          return `<a href="${escapeHtml(href)}"${titleAttribute(node.title)}${external}>${renderInline(node.content)}</a>`;
        }
        case "Image": {
          const src = markdownUrl(node.url, true);
          const alt = escapeHtml(node.alt);
          return src
            ? `<img src="${escapeHtml(src)}" alt="${alt}"${titleAttribute(node.title)}>`
            : alt;
        }
      }
    })
    .join("");

// Match the compact task markers accepted by the existing HTML compiler.
const normalizeTasks = (
  blocks: ReadonlyArray<Markdown.Block>,
): Markdown.Block[] =>
  blocks.map((block) => {
    if (block._tag === "Blockquote" || block._tag === "Island")
      return { ...block, blocks: normalizeTasks(block.blocks) };
    if (block._tag !== "List") return block;
    return {
      ...block,
      items: Array.map(block.items, (item) => {
        const blocks = normalizeTasks(item.blocks);
        const first = blocks[0];
        if (Option.isSome(item.checked) || first?._tag !== "Paragraph")
          return { ...item, blocks };
        const [head, ...tail] = first.content;
        const marker =
          head?._tag === "Text" && /^\[([xX ])\](?=\S)/.exec(head.value);
        if (!marker || head?._tag !== "Text") return { ...item, blocks };
        blocks[0] = {
          ...first,
          content: [
            { ...head, value: head.value.slice(marker[0].length) },
            ...tail,
          ],
        };
        return { ...item, blocks, checked: Option.some(marker[1] !== " ") };
      }),
    };
  });

type MarkdownHeading = {
  readonly id: string;
  readonly title: string;
  readonly depth: Markdown.HeadingLevel;
};

const compileBlocks = (
  blocks: ReadonlyArray<Markdown.Block>,
  allowTabs: boolean,
  headingIdPrefix = "",
) => {
  const codeBlocks: MarkdownCodeBlock[] = [];
  const headings: MarkdownHeading[] = [];
  const headingId = markdownHeadingIds();
  const tabGroups = new WeakSet<Markdown.Block>();

  const codeMarker = (code: MarkdownCodeBlock) =>
    `<markdown-code-block data-index="${codeBlocks.push(code) - 1}"></markdown-code-block>`;

  const tabMarker = (
    block: Markdown.Block,
    tabs: NonNullable<MarkdownCodeBlock["tabs"]>,
  ) => {
    tabGroups.add(block);
    return codeMarker({ code: "", language: "tabs", tabs });
  };

  const render = (blocks: ReadonlyArray<Markdown.Block>): string =>
    blocks.map((block) => renderBlock(block)).join("");

  const renderBlock = (block: Markdown.Block, topLevel = false): string => {
    switch (block._tag) {
      case "Heading": {
        const text = markdownInlineText(block.content);
        const id = headingIdPrefix + headingId(text);
        const escapedId = escapeHtml(id);
        const depth = block.level;
        headings.push({ id, title: normalizeText(text), depth });
        const anchor =
          depth === 2 || depth === 3
            ? `<a href="#${escapedId}" aria-hidden="true">#</a>`
            : "";
        return `<h${depth} id="${escapedId}">${renderInline(block.content)}${anchor}</h${depth}>`;
      }
      case "Paragraph":
        return `<p>${renderInline(block.content)}</p>`;
      case "CodeBlock": {
        const code = block.value;
        const language = Option.getOrElse(block.language, () => "text");
        const yaml =
          allowTabs && language === "tabs" ? Yaml.parse(code) : undefined;
        const tabs =
          yaml && Result.isSuccess(yaml)
            ? decodeTabs(yaml.success)
            : Option.none();
        return Option.isSome(tabs)
          ? tabMarker(
              block,
              Array.map(tabs.value, ({ markdown, ...tab }) => ({
                ...tab,
                ...compilePanel(
                  normalizeTasks(parse(markdown).document.blocks),
                ),
              })),
            )
          : codeMarker({ code, language });
      }
      case "Blockquote":
        return `<blockquote>${render(block.blocks)}</blockquote>`;
      case "ThematicBreak":
        return "<hr>";
      case "List": {
        // The parser does not expose list tightness. Keep single-paragraph
        // items compact unless the list contains a multi-paragraph item.
        const loose = markdownListIsLoose(block);
        const items = block.items
          .map((item) => {
            const first = item.blocks[0];
            const checked = Option.getOrUndefined(item.checked);
            const checkbox =
              checked === undefined
                ? ""
                : `<input type="checkbox" disabled${checked ? " checked" : ""}> `;
            const content = item.blocks
              .map((child, index) => {
                if (child._tag !== "Paragraph") return renderBlock(child);
                const body =
                  (index === 0 ? checkbox : "") + renderInline(child.content);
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
      case "Island": {
        if (
          !allowTabs ||
          !topLevel ||
          block.name !== "Tabs" ||
          !Array.isReadonlyArrayNonEmpty(block.blocks)
        )
          return render(block.blocks);
        const tabs = Option.all(
          Array.map(block.blocks, (panel) =>
            panel._tag === "Island" && panel.name === "Tab"
              ? Option.map(decodeTab(panel.attributes), (attributes) => ({
                  attributes,
                  blocks: panel.blocks,
                }))
              : Option.none(),
          ),
        );
        return Option.isSome(tabs)
          ? tabMarker(
              block,
              Array.map(tabs.value, ({ attributes, blocks }) => ({
                ...attributes,
                ...compilePanel(blocks),
              })),
            )
          : render(block.blocks);
      }
    }
  };

  // Panels are compiled separately so both renderers can mount only the selected one.
  const renderableBlocks = (
    blocks: ReadonlyArray<Markdown.Block>,
  ): Markdown.Block[] =>
    blocks.flatMap((block): ReadonlyArray<Markdown.Block> => {
      if (tabGroups.has(block))
        return [{ _tag: "Island", name: "Tabs", attributes: {}, blocks: [] }];
      switch (block._tag) {
        case "Island":
          return renderableBlocks(block.blocks);
        case "Blockquote":
          return [{ ...block, blocks: renderableBlocks(block.blocks) }];
        case "List":
          return [
            {
              ...block,
              items: Array.map(block.items, (item) => ({
                ...item,
                blocks: renderableBlocks(item.blocks),
              })),
            },
          ];
        default:
          return [block];
      }
    });

  const html = blocks.map((block) => renderBlock(block, true)).join("");
  const document = encodeMarkdownDocument({ blocks: renderableBlocks(blocks) });
  return { html, codeBlocks, headings, document };
};

const compilePanel = (blocks: ReadonlyArray<Markdown.Block>) => {
  const { headings: _headings, ...panel } = compileBlocks(blocks, false);
  return panel;
};

export const compileMarkdown = (
  source: string,
  options?: { headingIdPrefix?: string; allowTabs?: boolean },
) => {
  const blocks = parse(source).document.blocks;
  const { headings, ...compiled } = compileBlocks(
    normalizeTasks(blocks),
    options?.allowTabs ?? true,
    options?.headingIdPrefix,
  );
  return { ...compiled, source, headingIds: headings.map(({ id }) => id) };
};

export const compileMarkdownDocument = (source: string) => {
  const { document, problems } = parse(source);
  return {
    ...compileBlocks(normalizeTasks(document.blocks), true),
    source,
    problems,
    searchText: normalizeText(blockText(document.blocks, false)),
  };
};
