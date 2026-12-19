import { Markdown, MarkdownParser } from "effect/ui/html";
import { markdownVariableToken } from "./schema";

const supportsInline = (nodes: ReadonlyArray<Markdown.Inline>): boolean =>
  nodes.every((node) => {
    switch (node._tag) {
      case "Text":
      case "HardBreak":
      case "InlineCode":
        return true;
      case "Strong":
      case "Emphasis":
      case "Strikethrough":
      case "Link":
        return supportsInline(node.content);
      default:
        return false;
    }
  });

const supportsBlocks = (blocks: ReadonlyArray<Markdown.Block>): boolean =>
  blocks.every((block) => {
    switch (block._tag) {
      case "Paragraph":
      case "Heading":
        return supportsInline(block.content);
      case "List":
        return block.items.every((item) => supportsBlocks(item.blocks));
      case "Blockquote":
        return supportsBlocks(block.blocks);
      case "ThematicBreak":
      case "CodeBlock":
        return true;
      default:
        return false;
    }
  });

export const parseEditorMarkdown = (value: string) => {
  const { document, problems } = MarkdownParser.parseMarkdownLenient(value, {
    islands: {},
    inlineIslands: {},
  });
  return {
    document,
    supported: problems.length === 0 && supportsBlocks(document.blocks),
  };
};

const escapeText = (text: string) =>
  text
    .replaceAll("\u00a0", " ")
    .replace(/[\\`*_[\]<>~|&#@]/g, "\\$&")
    .replace(/\b(https?)(?=:\/\/)/gi, "$1\\")
    .replace(/\b(www)(?=\.)/gi, "$1\\");

const escapeInline = (text: string) => {
  let value = "";
  let start = 0;
  for (const match of text.matchAll(markdownVariableToken)) {
    value += escapeText(text.slice(start, match.index)) + match[0];
    start = match.index + match[0].length;
  }
  return value + escapeText(text.slice(start));
};

// Prevent literal text at the start of a line from becoming another block.
const escapeBlockStart = (text: string) =>
  text.replace(
    /^( {0,3})(:(?=:)|[-+](?=\s|$)|[-=](?=[ -=]*$)|\d{1,9}[.)](?=\s|$))/gm,
    (_, indent: string, marker: string) =>
      `${indent}${marker.slice(0, -1)}\\${marker.slice(-1)}`,
  );

const mark = (value: string, delimiter: string) =>
  value.replace(
    /^(\s*)(\S(?:[\s\S]*?\S)?)(\s*)$/,
    `$1${delimiter}$2${delimiter}$3`,
  );

const codeSpan = (contents: string) => {
  const text = contents.replace(/\r?\n/g, " ");
  if (!text) return "";
  let longest = 0;
  for (const [run] of text.matchAll(/`+/g))
    longest = Math.max(longest, run.length);
  const fence = "`".repeat(longest + 1);
  const pad = /^`|`$|^ .* $/.test(text) && /\S/.test(text) ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
};

const inlineFormat = (node: Node) => {
  if (!(node instanceof HTMLElement)) return undefined;
  switch (node.tagName) {
    case "B":
    case "STRONG":
      return "bold";
    case "I":
    case "EM":
      return "italic";
    case "DEL":
    case "S":
    case "STRIKE":
      return "strike";
    case "CODE":
      return "code";
    default:
      return undefined;
  }
};

const serializeInline = (nodes: Iterable<Node>): string => {
  let markdown = "";
  let format: ReturnType<typeof inlineFormat>;
  let text = "";
  const flush = () => {
    markdown +=
      format === "code"
        ? codeSpan(text)
        : format === "bold"
          ? mark(text, "**")
          : format === "italic"
            ? mark(text, "*")
            : format === "strike"
              ? mark(text, "~~")
              : text;
    text = "";
  };
  for (const node of nodes) {
    const next = inlineFormat(node);
    if (format !== next) {
      flush();
      format = next;
    }
    if (next === "code") text += node.textContent ?? "";
    else if (node instanceof Text) text += escapeInline(node.data);
    else if (node instanceof HTMLAnchorElement) {
      const contents = serializeInline(node.childNodes);
      const href = node.getAttribute("href") ?? "";
      const title = node.getAttribute("title");
      const quoted =
        title === null ? "" : ` "${title.replace(/[\\"]/g, "\\$&")}"`;
      const destination = /[\s<>()[\]\\]/.test(href)
        ? `<${href.replace(/[\\<>]/g, "\\$&")}>`
        : href;
      text += Markdown.isAllowedUrl(href)
        ? `[${contents}](${destination}${quoted})`
        : contents;
    } else if (node instanceof HTMLElement)
      text += node.tagName === "BR" ? "\\\n" : serializeInline(node.childNodes);
  }
  flush();
  return markdown;
};

// Editing engines append a trailing BR to make the last empty line focusable.
const trimFiller = (text: string) => text.replace(/\\\n$/, "");

const headingLevel = (node: HTMLElement) =>
  /^H[1-6]$/.test(node.tagName) ? Number(node.tagName[1]) : 0;

export const taskItemCheckbox =
  ":scope > input[data-markdown-task], :scope > :is(p,div) > input[data-markdown-task]";

const serializeList = (list: HTMLElement): string => {
  const start = list instanceof HTMLOListElement ? list.start : 0;
  return Array.from(list.children)
    .filter((item) => item.tagName === "LI")
    .map((item, index) => {
      const marker = list.tagName === "OL" ? `${start + index}. ` : "- ";
      const task = item.querySelector(taskItemCheckbox);
      const checkbox =
        task instanceof HTMLInputElement
          ? `[${task.checked ? "x" : " "}] `
          : "";
      const [first = "", ...lines] = serializeBlocks(item).split("\n");
      return [
        // Task markers need content to round-trip as checkboxes.
        `${marker}${checkbox}${first || (checkbox ? "&nbsp;" : "")}`.trimEnd(),
        ...lines.map((line) =>
          line ? `${" ".repeat(marker.length)}${line}` : "",
        ),
      ].join("\n");
    })
    .join("\n");
};

const serializeCodeBlock = (node: HTMLElement) => {
  const info = [node.dataset.language, node.dataset.meta]
    .filter(Boolean)
    .join(" ");
  const content = (node.innerText ?? node.textContent).replaceAll(
    "\u00a0",
    " ",
  );
  const marker = info.includes("`") ? "~" : "`";
  let length = 3;
  for (const run of content.matchAll(marker === "`" ? /`+/g : /~+/g))
    length = Math.max(length, run[0].length + 1);
  const fence = marker.repeat(length);
  return `${fence}${info}\n${content}\n${fence}`;
};

export const serializeBlocks = (root: Element): string => {
  const blocks: string[] = [];
  const inline: Node[] = [];
  const flush = () => {
    const paragraph = escapeBlockStart(
      trimFiller(serializeInline(inline)).trim(),
    );
    if (paragraph) blocks.push(paragraph);
    inline.length = 0;
  };
  for (const node of root.childNodes) {
    const tag = node instanceof HTMLElement ? node.tagName : "";
    if (node instanceof HTMLElement && (tag === "OL" || tag === "UL")) {
      flush();
      blocks.push(serializeList(node));
    } else if (node instanceof HTMLElement && headingLevel(node)) {
      flush();
      const text = trimFiller(serializeInline(node.childNodes)).trim();
      if (text) blocks.push(`${"#".repeat(headingLevel(node))} ${text}`);
    } else if (node instanceof HTMLElement && tag === "PRE") {
      flush();
      blocks.push(serializeCodeBlock(node));
    } else if (node instanceof HTMLElement && tag === "BLOCKQUOTE") {
      flush();
      blocks.push(
        serializeBlocks(node)
          .split("\n")
          .map((line) => (line ? `> ${line}` : ">"))
          .join("\n"),
      );
    } else if (tag === "HR") {
      flush();
      blocks.push("---");
    } else if (node instanceof HTMLElement && (tag === "P" || tag === "DIV")) {
      flush();
      blocks.push(serializeBlocks(node));
    } else {
      inline.push(node);
    }
  }
  flush();
  return blocks.filter(Boolean).join("\n\n");
};
