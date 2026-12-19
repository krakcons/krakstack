import { tokenize, type HighlightTokenClass } from "@tanstack/highlight";
import { themeTokenClasses } from "@tanstack/highlight/theme";
import { githubDarkTheme } from "@tanstack/highlight/themes/github-dark";
import { githubLightTheme } from "@tanstack/highlight/themes/github-light";
import { Effect, Option, Schema, Stream } from "effect";
import { Html, HtmlServer, Markdown } from "effect/ui/html";
import {
  MarkdownInputMessage as Message,
  formatEnabled,
  headingFormats,
  selectionToolbarEnabled,
  toolbarVariableMenuEnabled,
  markdownMenuKey,
  markdownSurfaceArgs,
  slashFormats,
} from "./index";
import { markdownInputClasses } from "./classes";
import type {
  MarkdownFormat,
  MarkdownInputFeatures,
  MarkdownToolbar,
  MarkdownTools,
} from "./schema";
import {
  parseEditorMarkdown,
  serializeBlocks,
  taskItemCheckbox,
} from "./markdown";
import { readBlockShortcut, readTaskMarker } from "./shortcuts";

const highlightName = (token: string) => `krakstack-markdown-${token}`;
const editorCodeSelector = "[data-slot=markdown-input] [role=textbox] pre";
const tokenColors = (
  selector: string,
  token: (typeof themeTokenClasses)[number],
) =>
  `${selector}{color:${githubLightTheme.tokens[token]}} .dark ${selector}{color:${githubDarkTheme.tokens[token]}}`;
const editorHighlightCss = [
  tokenColors(editorCodeSelector, "token"),
  ...themeTokenClasses.map((token) =>
    tokenColors(
      `${editorCodeSelector}::highlight(${highlightName(token)})`,
      token,
    ),
  ),
].join("\n");

const codeHighlightRanges = (block: HTMLPreElement) => {
  const document = block.ownerDocument;
  const source = block.innerText;
  const spans: { text: Text; start: number; end: number }[] = [];
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let offset = 0;
  while (walker.nextNode()) {
    const text = walker.currentNode;
    if (!(text instanceof Text) || !text.length) continue;
    // innerText also includes line breaks from BRs and block boundaries.
    const start = source.indexOf(text.data, offset);
    if (start < 0) return [];
    offset = start + text.length;
    spans.push({ text, start, end: offset });
  }

  const ranges: { token: HighlightTokenClass; range: Range }[] = [];
  let index = 0;
  offset = 0;
  for (const { className, value } of tokenize(source, {
    lang: block.dataset.language,
  }).tokens) {
    const start = offset;
    offset += value.length;
    if (!className) continue;
    while (spans[index] && spans[index].end <= start) index++;
    const first = spans[index];
    if (!first || first.start >= offset) continue;
    while (spans[index + 1] && spans[index + 1].start < offset) index++;
    const last = spans[index];
    const range = document.createRange();
    range.setStart(first.text, Math.max(0, start - first.start));
    range.setEnd(last.text, Math.min(last.text.length, offset - last.start));
    ranges.push({ token: className, range });
  }
  return ranges;
};

export const showMarkdownPopover = (element: HTMLElement | null) => {
  if (element?.showPopover && !element.matches(":popover-open"))
    element.showPopover();
};

export const markdownInputViews = <Msg>(
  taskLabel: string,
): Partial<Markdown.Views<Msg>> => ({
  // A read-only document can contain images. Display their descriptions without
  // loading remote resources merely because someone opened the editor.
  Image: (h, { alt }) => h.text(alt),
  CodeBlock: (h, { value, language, meta }) =>
    h.pre
      .attrs({
        "data-language": Option.getOrUndefined(language),
        "data-meta": Option.getOrUndefined(meta),
      })
      .children(h.code.children(value)),
  ListItem: (h, { checked }, children) =>
    h.li.children(
      Option.isSome(checked) &&
        h.input
          .class(markdownInputClasses.checkbox)
          .attrs({
            type: "checkbox",
            contenteditable: "false",
            "data-markdown-task": "",
            "aria-label": taskLabel,
          })
          .disabled(true)
          .checked(checked.value),
      children,
    ),
});

const EditorDocument = Html.component({
  name: "MarkdownInputDocument",
  props: Schema.Struct({
    document: Markdown.Document,
    taskLabel: Schema.String,
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.children(
      Markdown.viewBlocks<never>(h, h.props.document, {
        views: markdownInputViews(h.props.taskLabel),
      }),
    ),
});

const browserCommands = {
  bold: ["bold"],
  italic: ["italic"],
  paragraph: ["formatBlock", "p"],
  heading1: ["formatBlock", "h1"],
  heading2: ["formatBlock", "h2"],
  heading3: ["formatBlock", "h3"],
  bulletList: ["insertUnorderedList"],
  numberedList: ["insertOrderedList"],
  strike: ["strikeThrough"],
  quote: ["formatBlock", "blockquote"],
  codeBlock: ["formatBlock", "pre"],
  divider: ["insertHorizontalRule"],
  undo: ["undo"],
  redo: ["redo"],
} satisfies Record<
  Exclude<MarkdownFormat, "code" | "link" | "taskList">,
  [command: string, argument?: string]
>;

const closest = (node: Node, selector: string) =>
  (node instanceof Element ? node : node.parentElement)?.closest(selector);

const headingTags = ["h1", "h2", "h3", "h4", "h5", "h6"];

const blockBoundary = (node: ChildNode | undefined | null) =>
  !node ||
  (node instanceof HTMLElement &&
    node.matches("br,p,div,h1,h2,h3,h4,h5,h6,ul,ol,pre,blockquote,hr"));

const emptySlashLine = (editor: HTMLDivElement, range: Range) => {
  if (!range.collapsed) return undefined;
  const caret = range.startContainer;
  const paragraph = closest(caret, "p,div");
  if (!paragraph || !editor.contains(paragraph)) return undefined;
  const formatted = closest(caret, "li,pre,blockquote,h1,h2,h3,h4,h5,h6");
  if (formatted && editor.contains(formatted)) return undefined;

  if (
    !paragraph.textContent &&
    !paragraph.querySelector("div,p,ul,ol,pre,blockquote,hr,h1,h2,h3,h4,h5,h6")
  )
    return paragraph;

  if (caret !== editor) return undefined;
  // Browsers sometimes leave a bare BR instead of creating a paragraph.
  const next = editor.childNodes[range.startOffset];
  const previous = editor.childNodes[range.startOffset - 1];
  return next instanceof HTMLBRElement && blockBoundary(previous)
    ? next
    : undefined;
};

const taskCheckbox = `<input type="checkbox" class="${markdownInputClasses.checkbox}" contenteditable="false" data-markdown-task>`;

const taskInput = (checked: boolean) =>
  checked ? taskCheckbox.replace(">", " checked>") : taskCheckbox;

const blockMarkup = {
  paragraph: "<p><br></p>",
  heading1: "<h1><br></h1>",
  heading2: "<h2><br></h2>",
  heading3: "<h3><br></h3>",
  bulletList: "<ul><li><br></li></ul>",
  numberedList: "<ol><li><br></li></ol>",
  quote: "<blockquote><br></blockquote>",
  codeBlock: "<pre><br></pre>",
  divider: "<hr><p><br></p>",
  taskList: `<ul><li>${taskCheckbox}<br></li></ul>`,
} satisfies Record<(typeof slashFormats)[number], string>;

const getBlockMarkup = (format: MarkdownFormat) =>
  slashFormats.find((block) => block === format);

const shortcutMarkup = (
  shortcut: NonNullable<ReturnType<typeof readBlockShortcut>>,
) => {
  switch (shortcut.format) {
    case "heading": {
      const tag = `h${shortcut.level}`;
      return `<${tag}><br></${tag}>`;
    }
    case "numberedList":
      return `<ol start="${shortcut.start}"><li><br></li></ol>`;
    case "taskList":
      return `<ul><li>${taskInput(shortcut.checked)}<br></li></ul>`;
    default:
      return blockMarkup[shortcut.format];
  }
};

const paragraphContents = (
  editor: HTMLDivElement,
  paragraph: Element,
  text: Text,
) => {
  if (paragraph !== editor) {
    const range = editor.ownerDocument.createRange();
    range.selectNodeContents(paragraph);
    return range;
  }
  return inlineRunContents(editor, text);
};

const inlineRunContents = (block: Element, position: Node) => {
  const range = block.ownerDocument.createRange();
  let child = position;
  while (child.parentNode && child.parentNode !== block)
    child = child.parentNode;
  let first = child;
  let last = child;
  while (first.previousSibling && !blockBoundary(first.previousSibling))
    first = first.previousSibling;
  while (last.nextSibling && !blockBoundary(last.nextSibling))
    last = last.nextSibling;
  range.setStartBefore(first);
  range.setEndAfter(last);
  return range;
};

const mergeWithHeading = (
  editor: HTMLDivElement,
  selection: Selection | null,
) => {
  if (!selection?.rangeCount || !selection.isCollapsed) return false;
  const caret = selection.getRangeAt(0);
  const paragraph = closest(caret.startContainer, "p,div");
  const heading = paragraph?.previousElementSibling;
  if (
    !paragraph ||
    paragraph.parentElement !== editor ||
    !heading ||
    !headingTags.includes(heading.localName) ||
    paragraph.querySelector("p,div,ul,ol,pre,blockquote,hr,h1,h2,h3,h4,h5,h6")
  )
    return false;

  const leading = caret.cloneRange();
  leading.setStart(paragraph, 0);
  if (leading.toString() || leading.cloneContents().querySelector("br"))
    return false;

  const document = editor.ownerDocument;
  const merged = document.createElement(heading.localName);
  if (heading.textContent)
    merged.append(
      ...Array.from(heading.childNodes, (child) => child.cloneNode(true)),
    );
  const joinOffset = merged.textContent.length;
  merged.append(
    ...Array.from(paragraph.childNodes, (child) => child.cloneNode(true)),
  );

  // Keep the selection endpoint inside the paragraph so native insertion
  // cannot put the replacement into an adjacent list.
  const replacement = document.createRange();
  replacement.setStart(heading, 0);
  replacement.setEnd(paragraph, paragraph.childNodes.length);
  selection.removeAllRanges();
  selection.addRange(replacement);
  if (!document.execCommand("insertHTML", false, merged.outerHTML)) {
    selection.removeAllRanges();
    selection.addRange(caret);
    return false;
  }

  const inserted =
    selection.anchorNode && closest(selection.anchorNode, merged.localName);
  if (inserted) {
    const walker = document.createTreeWalker(inserted, NodeFilter.SHOW_TEXT);
    let offset = joinOffset;
    for (
      let child = walker.nextNode();
      child instanceof Text;
      child = walker.nextNode()
    ) {
      if (offset <= child.length) {
        selection.collapse(child, offset);
        break;
      }
      offset -= child.length;
    }
  }
  return true;
};

const insertBlockShortcut = (
  editor: HTMLDivElement,
  selection: Selection | null,
  features: MarkdownInputFeatures | undefined,
) => {
  if (!selection?.rangeCount || !selection.isCollapsed) return false;
  const caret = selection.getRangeAt(0);
  const text = caret.startContainer;
  if (!(text instanceof Text)) return false;
  const paragraph = closest(text, "p,div");
  const formatted = closest(text, "li,pre,code,blockquote,h1,h2,h3,h4,h5,h6");
  if (
    !paragraph ||
    !editor.contains(paragraph) ||
    (formatted && editor.contains(formatted))
  )
    return false;

  const document = editor.ownerDocument;
  const contents = paragraphContents(editor, paragraph, text);
  const marker = contents.cloneRange();
  marker.setEnd(text, caret.startOffset);
  const shortcut = readBlockShortcut(marker.toString());
  if (!shortcut) return false;
  const format =
    shortcut.format === "heading"
      ? headingFormats[shortcut.level - 1]
      : shortcut.format;
  if (format && !formatEnabled(features, format)) return false;
  let markup = shortcutMarkup(shortcut);
  let replaced = marker;
  let caretTarget: string | undefined;
  const tail = contents.cloneRange();
  tail.setStart(text, caret.startOffset);
  if (tail.toString()) {
    if (shortcut.format === "divider" || shortcut.format === "codeBlock")
      return false;
    const template = document.createElement("template");
    template.innerHTML = markup;
    const block = template.content.firstElementChild;
    if (!block) return false;
    const target = block.querySelector("li") ?? block;
    target.querySelector("br")?.remove();
    target.append(tail.cloneContents());
    markup = block.outerHTML;
    replaced = contents;
    caretTarget = target.localName;
  }

  // Replace the marker and the existing paragraph in one undoable operation.
  selection.removeAllRanges();
  selection.addRange(replaced);
  if (document.execCommand("insertHTML", false, markup)) {
    if (caretTarget && selection.anchorNode) {
      const target = closest(selection.anchorNode, caretTarget);
      if (target && editor.contains(target))
        selection.collapse(target, shortcut.format === "taskList" ? 1 : 0);
    }
    return true;
  }

  selection.removeAllRanges();
  selection.addRange(caret);
  return false;
};

const placeTaskCaret = (selection: Selection, task: Element) => {
  const line = task.parentElement;
  if (!line) return;
  // Some engines already add a caret filler to a checkbox-only item.
  if (line.childNodes.length === 1)
    line.append(task.ownerDocument.createElement("br"));
  const caret = task.ownerDocument.createRange();
  caret.setStartAfter(task);
  caret.collapse(true);
  selection.removeAllRanges();
  selection.addRange(caret);
};

const matchTask = (editor: HTMLDivElement, selection: Selection | null) => {
  const text = selection?.anchorNode;
  if (!(text instanceof Text) || !selection?.isCollapsed) return false;
  const item = closest(text, "li");
  if (!item || !editor.contains(item) || item.querySelector(taskItemCheckbox))
    return false;
  const offset = selection.anchorOffset;
  const marker = editor.ownerDocument.createRange();
  marker.selectNodeContents(item);
  marker.setEnd(text, offset);
  const checked = readTaskMarker(marker.toString());
  if (checked === undefined) return false;
  const tail = editor.ownerDocument.createRange();
  tail.selectNodeContents(item);
  tail.setStart(text, offset);
  const emptyTail =
    !tail.toString() && !tail.cloneContents().querySelector("ul,ol,hr,input");
  if (emptyTail) marker.setEnd(item, item.childNodes.length);
  selection.removeAllRanges();
  selection.addRange(marker);
  if (
    editor.ownerDocument.execCommand("insertHTML", false, taskInput(checked))
  ) {
    const task = item.querySelector(taskItemCheckbox);
    if (task) placeTaskCaret(selection, task);
    return true;
  }
  selection.collapse(text, offset);
  return false;
};

const toggleTaskList = (editor: HTMLDivElement, selection: Selection) => {
  const document = editor.ownerDocument;
  const selectedItem = () => {
    const item = selection.anchorNode && closest(selection.anchorNode, "li");
    return item && editor.contains(item) ? item : undefined;
  };
  if (!selectedItem()) document.execCommand("insertUnorderedList");
  const item = selectedItem();
  if (!item) return;

  const task = item.querySelector(taskItemCheckbox);
  const range = document.createRange();
  if (task) range.selectNode(task);
  else range.setStart(item, 0);
  selection.removeAllRanges();
  selection.addRange(range);
  if (task) document.execCommand("delete");
  else document.execCommand("insertHTML", false, taskCheckbox);
};

const toggleTaskCheckbox = (
  editor: HTMLDivElement,
  task: HTMLInputElement,
  selection: Selection,
) => {
  const parent = task.parentElement;
  if (!parent) return false;
  const replacement = task.cloneNode();
  if (!(replacement instanceof HTMLInputElement)) return false;
  replacement.toggleAttribute("checked", !task.hasAttribute("checked"));

  const document = editor.ownerDocument;
  editor.focus({ preventScroll: true });
  const marker = document.createRange();
  marker.selectNode(task);
  selection.removeAllRanges();
  selection.addRange(marker);
  document.execCommand("insertHTML", false, replacement.outerHTML);
  if (editor.contains(task)) return false;

  parent
    .querySelector<HTMLInputElement>(":scope > input[data-markdown-task]")
    ?.focus({ preventScroll: true });
  return true;
};

const continueTask = (editor: HTMLDivElement, selection: Selection | null) => {
  if (!selection?.rangeCount) return false;
  const caret = selection.getRangeAt(0);
  const item = closest(caret.startContainer, "li");
  const list = item?.parentElement;
  const task = item?.querySelector(taskItemCheckbox);
  if (
    !item ||
    !list ||
    !editor.contains(item) ||
    !(task instanceof HTMLInputElement) ||
    closest(caret.endContainer, "li") !== item ||
    closest(caret.startContainer, "pre")?.closest("li") === item
  )
    return false;
  if (caret.collapsed && !item.textContent.trim())
    return exitEmptyListItem(editor, selection);

  // Keep the replacement inside the current list. Selecting the list itself
  // lets the browser insert the fragment into a following list instead.
  const left = caret.cloneRange();
  left.setStart(item, 0);
  left.setEnd(caret.startContainer, caret.startOffset);
  const right = caret.cloneRange();
  right.setStart(caret.endContainer, caret.endOffset);
  right.setEnd(item, item.childNodes.length);
  const before = editor.ownerDocument.createElement("li");
  const after = editor.ownerDocument.createElement("li");
  before.append(left.cloneContents());
  after.append(right.cloneContents());
  after.querySelector(taskItemCheckbox)?.remove();
  if (!before.querySelector(taskItemCheckbox)) before.prepend(task.cloneNode());
  after.insertAdjacentHTML("afterbegin", taskCheckbox);
  const itemIndex = Array.from(list.children).indexOf(item);
  const fragment = editor.ownerDocument.createElement(list.localName);
  fragment.append(before, after);

  const replacement = editor.ownerDocument.createRange();
  replacement.selectNodeContents(item);
  selection.removeAllRanges();
  selection.addRange(replacement);
  if (
    !editor.ownerDocument.execCommand("insertHTML", false, fragment.outerHTML)
  ) {
    selection.removeAllRanges();
    selection.addRange(caret);
    return false;
  }
  const next = list.children[itemIndex + 1];
  const nextTask = next?.querySelector(taskItemCheckbox);
  if (nextTask) placeTaskCaret(selection, nextTask);
  return true;
};

const exitEmptyListItem = (
  editor: HTMLDivElement,
  selection: Selection | null,
) => {
  if (!selection?.isCollapsed || !selection.anchorNode) return false;
  const item = closest(selection.anchorNode, "li");
  const list = item?.parentElement;
  if (
    !item ||
    !list ||
    !editor.contains(list) ||
    item.textContent.trim() ||
    item.querySelector("ul,ol") ||
    list.closest("li")
  )
    return false;

  const command =
    list.tagName === "OL" ? "insertOrderedList" : "insertUnorderedList";
  const task = item.querySelector(taskItemCheckbox);
  if (task) {
    const range = editor.ownerDocument.createRange();
    range.selectNode(task);
    selection.removeAllRanges();
    selection.addRange(range);
    editor.ownerDocument.execCommand("delete");
  }
  return editor.ownerDocument.execCommand(command);
};

const selectedInlineCode = (range: Range) => {
  const container = range.startContainer;
  const code = closest(container, "code");
  if (
    code &&
    !code.closest("pre") &&
    code === closest(range.endContainer, "code")
  )
    return code;
  if (
    container === range.endContainer &&
    range.endOffset === range.startOffset + 1
  ) {
    const child = container.childNodes[range.startOffset];
    if (
      child instanceof Element &&
      child.matches("code") &&
      !child.closest("pre")
    )
      return child;
  }
  return undefined;
};

const wrapCodeInLink = (
  selection: Selection,
  range: Range,
  link: HTMLAnchorElement,
  code: HTMLElement,
) => {
  const clone = link.cloneNode(false);
  if (!(clone instanceof HTMLAnchorElement)) return false;
  if (link.contains(range.commonAncestorContainer)) {
    const before = range.cloneRange();
    before.setStart(link, 0);
    before.setEnd(range.startContainer, range.startOffset);
    const after = range.cloneRange();
    after.setStart(range.endContainer, range.endOffset);
    after.setEnd(link, link.childNodes.length);
    clone.append(before.cloneContents(), code, after.cloneContents());
  } else {
    clone.append(code);
  }

  const replacement = link.ownerDocument.createRange();
  replacement.selectNode(link);
  selection.removeAllRanges();
  selection.addRange(replacement);
  if (link.ownerDocument.execCommand("insertHTML", false, clone.outerHTML))
    return true;
  selection.removeAllRanges();
  selection.addRange(range);
  return false;
};

const toggleCode = (
  editor: HTMLDivElement,
  selection: Selection,
  range: Range,
) => {
  const document = editor.ownerDocument;
  const blocks = "p,div,li,h1,h2,h3,h4,h5,h6";
  const block = closest(range.startContainer, blocks);
  if (
    !block ||
    !editor.contains(block) ||
    block !== closest(range.endContainer, blocks)
  )
    return;

  const code = selectedInlineCode(range);
  if (code) {
    // Replacing only the CODE node lets the browser keep its formatting.
    // Replace the surrounding inline run in one undoable edit instead.
    const contents = inlineRunContents(block, code);
    const prefix = contents.cloneRange();
    prefix.setEndBefore(code);
    const index = prefix.cloneContents().querySelectorAll("code").length;
    const fragment = document.createElement("div");
    fragment.append(contents.cloneContents());
    const target = fragment.querySelectorAll("code")[index];
    if (!target) return;
    const span = document.createElement("span");
    const marker = "data-markdown-code-replacement";
    span.setAttribute(marker, "");
    span.textContent = target.textContent;
    target.replaceWith(span);
    let caretOffset = 0;
    if (range.collapsed) {
      const beforeCaret = range.cloneRange();
      beforeCaret.setStart(code, 0);
      caretOffset = beforeCaret.toString().length;
    }
    const collapsed = range.collapsed;
    selection.removeAllRanges();
    selection.addRange(contents);
    if (!document.execCommand("insertHTML", false, fragment.innerHTML)) {
      selection.removeAllRanges();
      selection.addRange(range);
      return;
    }
    const inserted = block.querySelector(`[${marker}]`);
    if (inserted) {
      inserted.removeAttribute(marker);
      if (collapsed && inserted.firstChild)
        selection.collapse(inserted.firstChild, caretOffset);
      else selection.selectAllChildren(inserted);
    }
    return;
  }
  if (range.collapsed || closest(range.startContainer, "pre")) return;
  const text = range.toString();
  const contents = range.cloneContents();
  if (contents.querySelector("br,code") || text.includes("\n")) return;
  const element = document.createElement("code");
  element.textContent = text;
  const startLink = closest(range.startContainer, "a");
  const endLink = closest(range.endContainer, "a");
  const wholeLink =
    range.startContainer === range.endContainer &&
    range.endOffset === range.startOffset + 1
      ? range.startContainer.childNodes[range.startOffset]
      : undefined;
  const link = startLink === endLink ? (startLink ?? wholeLink) : undefined;
  // Wrapping mixed linked and unlinked text in a code span would discard URLs.
  const insertedCode =
    link instanceof HTMLAnchorElement
      ? wrapCodeInLink(selection, range, link, element)
      : !startLink &&
        !endLink &&
        !contents.querySelector("a") &&
        document.execCommand("insertHTML", false, element.outerHTML);
  if (insertedCode && selection.anchorNode) {
    const inserted = closest(selection.anchorNode, "code");
    if (inserted) selection.selectAllChildren(inserted);
  }
};

export type MarkdownSurfaceArgs = Schema.Struct.Type<
  typeof markdownSurfaceArgs
>;

export const runMarkdownSurface = Effect.fnUntraced(function* (
  node: HTMLDivElement,
  initial: MarkdownSurfaceArgs,
  changes: Stream.Stream<MarkdownSurfaceArgs>,
  send: (message: typeof Message.Type) => void,
) {
  const document = node.ownerDocument;
  const selection = document.getSelection();
  let current = initial;
  let source = initial.value;
  let baseline = "";
  let last = "";
  let supported = false;
  let composing = false;
  let replacement: string | undefined;
  let savedRange: Range | undefined;
  let slashText: Text | undefined;
  let openingSlash = false;
  let toolbarMenu: { trigger: MarkdownToolbar; query: string } | undefined;
  let tools: typeof MarkdownTools.Type = null;
  let slashHint: (typeof Message.Type & { _tag: "SlashHintChanged" })["hint"] =
    null;
  let activeMarks: readonly MarkdownFormat[] = [];
  let activeHeading: (typeof headingFormats)[number] | null = null;
  const codeBlockIds = new WeakMap<HTMLPreElement, number>();
  let nextCodeBlockId = 0;
  let codeBlocks: Extract<
    typeof Message.Type,
    { _tag: "CodeBlocksChanged" }
  >["blocks"] = [];
  let ownsHistory = false;
  let atHistoryBase = true;
  let historyBase = "";
  let history = { undo: false, redo: false };
  const pending: string[] = [];
  type LinkPosition = Extract<
    typeof Message.Type,
    { _tag: "LinkPositionChanged" }
  >["position"];
  let linkTarget:
    | {
        range: Range;
        anchor: HTMLAnchorElement | undefined;
        position: LinkPosition;
      }
    | undefined;
  let nextLinkId = 0;
  let dismissedLink: HTMLAnchorElement | undefined;
  let applyingLink = false;

  const editable = () => supported && !current.disabled;
  const canOpenSlash = () =>
    current.features?.slashMenu !== false && current.slashItems.length > 0;
  const hasVariables = () =>
    current.slashItems.some((item) => item._tag === "Variable");
  const canOpenToolbarMenu = (trigger: MarkdownToolbar) =>
    toolbarVariableMenuEnabled(current.features, trigger, hasVariables());
  const updateHistory = () => {
    const next = {
      undo:
        editable() &&
        ownsHistory &&
        !atHistoryBase &&
        document.queryCommandEnabled("undo"),
      redo: editable() && ownsHistory && document.queryCommandEnabled("redo"),
    };
    if (history.undo === next.undo && history.redo === next.redo) return;
    history = next;
    send(Message.HistoryChanged({ history }));
  };
  const inside = (range: Range) => node.contains(range.commonAncestorContainer);
  const wrapper = node.closest("[data-slot=markdown-input]");
  const linkAt = (range: Range) => {
    const anchor = closest(range.startContainer, "a");
    return anchor instanceof HTMLAnchorElement &&
      node.contains(anchor) &&
      anchor === closest(range.endContainer, "a")
      ? anchor
      : undefined;
  };
  const linkPosition = (
    range: Range,
    anchor?: HTMLAnchorElement,
  ): LinkPosition => {
    const target = anchor ?? range;
    const bounds =
      Array.from(target.getClientRects()).at(-1) ??
      target.getBoundingClientRect();
    const editorBounds = node.getBoundingClientRect();
    const left = bounds.height ? bounds.left : editorBounds.left + 16;
    const top = bounds.height ? bounds.top : editorBounds.top + 12;
    const bottom = bounds.height ? bounds.bottom : top + 24;
    const viewport = document.documentElement;
    const above = viewport.clientHeight - bottom < 100 && top > 100;
    return {
      x: Math.max(4, Math.min(left, viewport.clientWidth - 324)),
      y: above ? top - 5 : bottom + 5,
      above,
    };
  };
  const hideLink = (dismiss = false) => {
    if (!linkTarget) return;
    if (dismiss) dismissedLink = linkTarget.anchor;
    linkTarget = undefined;
    send(Message.LinkHidden());
  };
  const openLink = (
    range: Range,
    anchor: HTMLAnchorElement | undefined,
    focus: boolean,
  ) => {
    const position = linkPosition(range, anchor);
    linkTarget = { range: range.cloneRange(), anchor, position };
    send(
      Message.LinkOpened({
        id: nextLinkId++,
        href: anchor?.getAttribute("href") ?? null,
        focus,
        position,
      }),
    );
  };
  const syncLink = (focused: Element | null, range?: Range) => {
    if (applyingLink) return;
    if (!editable() || !formatEnabled(current.features, "link")) {
      hideLink();
      return;
    }
    if (!(
      focused?.closest("[data-markdown-link-form]") &&
      wrapper?.contains(focused)
    )) {
      const anchor = range?.collapsed ? linkAt(range) : undefined;
      if (dismissedLink !== anchor) dismissedLink = undefined;
      const previous = linkTarget?.range;
      const sameRange =
        range &&
        previous &&
        range.startContainer === previous.startContainer &&
        range.startOffset === previous.startOffset &&
        range.endContainer === previous.endContainer &&
        range.endOffset === previous.endOffset;
      if (range && anchor && anchor !== dismissedLink) {
        if (linkTarget?.anchor !== anchor) openLink(range, anchor, false);
      } else if (!sameRange) {
        hideLink();
      }
    }
    if (!linkTarget) return;
    const position = linkPosition(linkTarget.range, linkTarget.anchor);
    if (
      position.x === linkTarget.position.x &&
      position.y === linkTarget.position.y &&
      position.above === linkTarget.position.above
    )
      return;
    linkTarget.position = position;
    send(Message.LinkPositionChanged({ position }));
  };
  const registry = "Highlight" in globalThis ? CSS.highlights : undefined;
  const paintedRanges: Array<{ highlight: Highlight; range: Range }> = [];
  const clearHighlights = () => {
    for (const { highlight, range } of paintedRanges) highlight.delete(range);
    paintedRanges.length = 0;
  };
  const paintCode = () => {
    if (!registry) return;
    clearHighlights();
    for (const block of node.querySelectorAll("pre[data-language]")) {
      if (!(block instanceof HTMLPreElement)) continue;
      for (const { token, range } of codeHighlightRanges(block)) {
        const name = highlightName(token);
        let highlight = registry.get(name);
        if (!highlight) {
          highlight = new Highlight();
          registry.set(name, highlight);
        }
        highlight.add(range);
        paintedRanges.push({ highlight, range });
      }
    }
  };
  yield* Effect.acquireRelease(
    Effect.sync(() => {
      const style = document.createElement("style");
      style.textContent = editorHighlightCss;
      document.head.append(style);
      return style;
    }),
    (style) =>
      Effect.sync(() => {
        clearHighlights();
        style.remove();
      }),
  );
  // Place the native selects over the blocks without putting controls in
  // contenteditable, where typing, paste and undo could move or copy them.
  const syncCodeBlocks = () => {
    const blocks =
      editable() && current.features?.codeLanguage !== false && wrapper
        ? Array.from(node.querySelectorAll("pre"), (block) => {
            let id = codeBlockIds.get(block);
            if (id === undefined) {
              id = nextCodeBlockId++;
              codeBlockIds.set(block, id);
            }
            const frame = wrapper.getBoundingClientRect();
            const bounds = block.getBoundingClientRect();
            return {
              id,
              language: block.dataset.language ?? "",
              left: bounds.left - frame.left - wrapper.clientLeft + 1,
              right:
                frame.left +
                wrapper.clientLeft +
                wrapper.clientWidth -
                bounds.right +
                1,
              top: bounds.top - frame.top - wrapper.clientTop + 1,
            };
          })
        : [];
    if (
      blocks.length === codeBlocks.length &&
      blocks.every((block, index) => {
        const previous = codeBlocks[index];
        return (
          previous.id === block.id &&
          previous.language === block.language &&
          previous.top === block.top &&
          previous.left === block.left &&
          previous.right === block.right
        );
      })
    )
      return;
    codeBlocks = blocks;
    send(Message.CodeBlocksChanged({ blocks }));
  };
  const setSlashHint = (hint: typeof slashHint) => {
    if (hint?.x === slashHint?.x && hint?.y === slashHint?.y) return;
    slashHint = hint;
    send(Message.SlashHintChanged({ hint }));
  };
  const setTools = (next: typeof MarkdownTools.Type) => {
    if (
      next?.kind === tools?.kind &&
      next?.x === tools?.x &&
      next?.y === tools?.y &&
      next?.trigger === tools?.trigger &&
      next?.toolbarQuery === tools?.toolbarQuery &&
      next?.selectionPosition?.x === tools?.selectionPosition?.x &&
      next?.selectionPosition?.y === tools?.selectionPosition?.y &&
      next?.maxHeight === tools?.maxHeight &&
      next?.items.length === tools?.items.length &&
      next?.items.every((item, index) => {
        const previous = tools?.items[index];
        return (
          previous &&
          markdownMenuKey(item) === markdownMenuKey(previous) &&
          item.label === previous.label
        );
      }) !== false
    )
      return;
    tools = next;
    send(Message.ToolsChanged({ tools }));
  };
  const closeTools = () => {
    slashText = undefined;
    toolbarMenu = undefined;
    setTools(null);
  };
  const updateMarks = (range?: Range) => {
    const marks: MarkdownFormat[] = [];
    let heading: typeof activeHeading = null;
    if (range) {
      const block = closest(range.commonAncestorContainer, "h1,h2,h3");
      if (block)
        heading = headingFormats[headingTags.indexOf(block.localName)] ?? null;
      if (document.queryCommandState("bold")) marks.push("bold");
      if (document.queryCommandState("italic")) marks.push("italic");
      if (document.queryCommandState("strikeThrough")) marks.push("strike");
      if (selectedInlineCode(range)) marks.push("code");
    }
    if (marks.join(",") === activeMarks.join(",") && heading === activeHeading)
      return;
    activeMarks = marks;
    activeHeading = heading;
    send(Message.MarksChanged({ marks, heading }));
  };
  const slashRange = (range: Range) => {
    if (
      !slashText ||
      !range.collapsed ||
      range.startContainer !== slashText ||
      range.startOffset !== slashText.length ||
      !/^\/[^/\n]{0,40}$/.test(slashText.data)
    )
      return undefined;
    const marker = range.cloneRange();
    marker.setStart(slashText, 0);
    return marker;
  };
  const syncTools = () => {
    const focused = document.activeElement;
    if (
      !editable() ||
      composing ||
      !wrapper ||
      focused !== node ||
      !selection?.rangeCount
    ) {
      syncLink(focused);
      setSlashHint(null);
      if (
        !focused?.closest("[data-markdown-selection-tools]") ||
        !wrapper?.contains(focused)
      ) {
        closeTools();
      }
      if (!editable() || !wrapper?.contains(focused)) {
        updateMarks();
      }
      return;
    }
    const range = selection.getRangeAt(0);
    if (!inside(range)) {
      syncLink(focused);
      setSlashHint(null);
      closeTools();
      updateMarks();
      return;
    }
    if (closest(range.commonAncestorContainer, "pre")) {
      syncLink(focused);
      setSlashHint(null);
      closeTools();
      updateMarks();
      return;
    }
    syncLink(focused, range);
    if (toolbarMenu && !canOpenToolbarMenu(toolbarMenu.trigger))
      toolbarMenu = undefined;
    const toolbarQuery = toolbarMenu?.query;
    const emptyLine =
      !toolbarMenu && canOpenSlash() ? emptySlashLine(node, range) : undefined;
    if (emptyLine && emptyLine !== node) {
      const caret = range.getBoundingClientRect();
      const line = caret.height ? caret : emptyLine.getBoundingClientRect();
      const origin = wrapper.getBoundingClientRect();
      setSlashHint({
        x: line.left - origin.left - wrapper.clientLeft,
        y: line.top - origin.top - wrapper.clientTop + line.height / 2,
      });
    } else {
      setSlashHint(null);
    }
    updateMarks(range);
    const marker = canOpenSlash() ? slashRange(range) : undefined;
    if (slashText && !marker) slashText = undefined;
    const menu = marker !== undefined || toolbarQuery !== undefined;
    if (
      !menu &&
      (range.collapsed ||
        !selectionToolbarEnabled(current.features, hasVariables()))
    ) {
      setTools(null);
      return;
    }
    const anchor = (marker ?? range).getBoundingClientRect();
    const surface = node.getBoundingClientRect();
    const left = anchor.height ? anchor.left : surface.left + 16;
    const topEdge = anchor.height ? anchor.top : surface.top + 12;
    const bottom = anchor.height ? anchor.bottom : topEdge + 24;
    const origin = wrapper.getBoundingClientRect();
    const viewport = document.documentElement;
    const above =
      topEdge >= 43 &&
      (topEdge - surface.top >= 43 || bottom + 43 > viewport.clientHeight);
    const selectionWidth = current.slashItems.some(
      (item) => item._tag === "Variable",
    )
      ? 208
      : 170;
    const selectionPosition = {
      x: Math.max(
        4,
        Math.min(
          left,
          Math.min(origin.right, viewport.clientWidth) - selectionWidth,
        ),
      ),
      y: Math.max(
        5,
        Math.min(above ? topEdge - 43 : bottom + 5, viewport.clientHeight - 43),
      ),
    };
    if (!menu) {
      setTools({ kind: "selection", ...selectionPosition, items: [] });
      return;
    }
    const query = (toolbarQuery ?? slashText?.data.slice(1) ?? "")
      .replaceAll("\u00a0", " ")
      .trim()
      .toLocaleLowerCase();
    const items = current.slashItems.filter(
      (item) =>
        (!toolbarMenu || item._tag === "Variable") &&
        (item.label.toLocaleLowerCase().includes(query) ||
          (item._tag === "Variable" &&
            item.key.toLocaleLowerCase().includes(query))),
    );
    const menuHeight = Math.min(
      256,
      Math.max(38, items.length * 28 + 10) + (toolbarQuery ? 28 : 0),
    );
    const trigger =
      toolbarMenu &&
      wrapper.querySelector(
        `[data-markdown-menu-trigger="${toolbarMenu.trigger}"]`,
      );
    const triggerBounds = trigger?.getBoundingClientRect();
    const selectionBounds =
      toolbarMenu?.trigger === "selection"
        ? trigger
            ?.closest("[data-markdown-selection-tools]")
            ?.getBoundingClientRect()
        : undefined;
    // Both popovers move on scroll. Align with the selection toolbar's next position.
    const offsetX = selectionBounds
      ? selectionPosition.x - selectionBounds.left
      : 0;
    const offsetY = selectionBounds
      ? selectionPosition.y - selectionBounds.top
      : 0;
    const anchorTop = triggerBounds ? triggerBounds.top + offsetY : topEdge;
    const anchorBottom = triggerBounds
      ? triggerBounds.bottom + offsetY
      : bottom;
    const roomBelow = viewport.clientHeight - anchorBottom - 10;
    const roomAbove = anchorTop - 10;
    const menuAbove = triggerBounds
      ? roomBelow < 72 && roomAbove > roomBelow
      : roomBelow < menuHeight && roomAbove >= menuHeight;
    const maxHeight = triggerBounds
      ? Math.min(256, Math.max(48, menuAbove ? roomAbove : roomBelow))
      : undefined;
    const height = Math.min(menuHeight, maxHeight ?? menuHeight);
    const top = menuAbove ? anchorTop - height - 5 : anchorBottom + 5;
    setTools({
      kind: "slash",
      x: Math.max(
        4,
        triggerBounds
          ? Math.min(triggerBounds.left + offsetX, viewport.clientWidth - 244)
          : Math.min(left, Math.min(origin.right, viewport.clientWidth) - 256),
      ),
      y: Math.max(5, Math.min(top, viewport.clientHeight - height - 5)),
      items,
      trigger: toolbarMenu?.trigger,
      toolbarQuery,
      selectionPosition:
        toolbarMenu?.trigger === "selection" ? selectionPosition : undefined,
      maxHeight,
    });
  };
  const rememberSelection = () => {
    if (!selection?.rangeCount) return;
    const range = selection.getRangeAt(0);
    if (inside(range)) savedRange = range.cloneRange();
  };
  const syncSelection = () => {
    rememberSelection();
    syncTools();
  };
  const syncTasks = () => {
    for (const task of node.querySelectorAll<HTMLInputElement>(
      "input[data-markdown-task]",
    )) {
      task.disabled = !editable();
      task.contentEditable = "false";
      task.setAttribute("aria-label", current.taskLabel);
    }
  };
  const syncHeadingPlaceholders = () => {
    const attribute = "data-heading-placeholder";
    for (const heading of node.querySelectorAll(
      `${headingTags.join(",")},[${attribute}]`,
    )) {
      const label =
        editable() && !heading.textContent.trim()
          ? current.headingLabels[headingTags.indexOf(heading.localName)]
          : undefined;
      if (!label) heading.removeAttribute(attribute);
      else if (heading.getAttribute(attribute) !== label)
        heading.setAttribute(attribute, label);
    }
  };
  const publish = () => {
    syncCodeBlocks();
    syncHeadingPlaceholders();
    if (!editable() || composing || replacement !== undefined) return;
    paintCode();
    const value = serializeBlocks(node);
    if (value === last) return;
    last = value;
    const markdown = value === baseline ? source : value;
    // Keep recent values so batched host echoes do not overwrite newer input.
    if (pending.length === 32) pending.shift();
    pending.push(markdown);
    send(Message.Changed({ value: markdown }));
  };
  const load = Effect.fnUntraced(function* (value: string) {
    const parsed = parseEditorMarkdown(value);
    const { html } = yield* HtmlServer.renderToHtml(
      EditorDocument,
      { document: parsed.document, taskLabel: current.taskLabel },
      { static: true },
    );
    const template = document.createElement("template");
    template.innerHTML = html;
    node.replaceChildren(
      ...(template.content.firstElementChild?.childNodes ?? []),
    );
    if (document.activeElement === node && selection?.rangeCount)
      selection.collapse(node, 0);
    savedRange = undefined;
    hideLink();
    dismissedLink = undefined;
    setSlashHint(null);
    closeTools();
    updateMarks();
    pending.length = 0;
    source = value;
    baseline = parsed.supported ? serializeBlocks(node) : "";
    last = baseline;
    ownsHistory = false;
    history = { undo: false, redo: false };
    supported = parsed.supported;
    syncTasks();
    syncHeadingPlaceholders();
    paintCode();
    send(Message.Loaded({ supported }));
    codeBlocks = [];
    syncCodeBlocks();
  });
  const replace = Effect.fnUntraced(function* (value: string) {
    replacement = value;
    yield* load(value);
    replacement = undefined;
  });
  yield* load(initial.value);

  yield* Effect.acquireRelease(
    Effect.sync(() => {
      const observer = new ResizeObserver(syncCodeBlocks);
      observer.observe(node);
      if (wrapper) observer.observe(wrapper);
      return observer;
    }),
    (observer) => Effect.sync(() => observer.disconnect()),
  );

  const listeners = yield* Effect.acquireRelease(
    Effect.sync(() => new AbortController()),
    (controller) => Effect.sync(() => controller.abort()),
  );
  const options = { signal: listeners.signal };
  document.addEventListener("selectionchange", syncSelection, options);
  document.addEventListener("focusin", syncTools, options);
  document.addEventListener(
    "input",
    (event) => {
      toolbarMenu = undefined;
      if (
        !ownsHistory ||
        (event.target instanceof Element &&
          (node.contains(event.target) ||
            (wrapper?.contains(event.target) &&
              event.target.matches("[data-markdown-code-language]"))))
      )
        return;
      // Don't undo through another control's edits: the browser stack is document-wide.
      ownsHistory = false;
      queueMicrotask(updateHistory);
    },
    { ...options, capture: true },
  );
  document.addEventListener("scroll", syncTools, {
    ...options,
    capture: true,
    passive: true,
  });
  document.defaultView?.addEventListener("resize", syncTools, options);
  node.addEventListener("focusout", rememberSelection, options);
  node.addEventListener("blur", () => setSlashHint(null), options);
  node.addEventListener(
    "input",
    (event) => {
      if (openingSlash) {
        openingSlash = false;
        if (selection?.anchorNode instanceof Text)
          slashText = selection.anchorNode;
      }
      if (event.target instanceof HTMLInputElement) {
        // Keep the markup and the live property in sync for native edits that copy a task.
        event.target.toggleAttribute("checked", event.target.checked);
      } else if (event instanceof InputEvent) {
        if (event.inputType === "historyUndo") {
          atHistoryBase = serializeBlocks(node) === historyBase;
        } else if (event.inputType === "historyRedo") {
          atHistoryBase = false;
        } else {
          if (!ownsHistory) historyBase = last;
          ownsHistory = true;
          atHistoryBase = false;
        }
        updateHistory();
      }
      syncSelection();
      publish();
    },
    options,
  );
  node.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!editable() || !(target instanceof Element)) return;
      if (
        target.closest("a") ||
        (selection &&
          target instanceof HTMLInputElement &&
          target.matches("[data-markdown-task]") &&
          toggleTaskCheckbox(node, target, selection))
      )
        event.preventDefault();
    },
    options,
  );
  node.addEventListener(
    "keydown",
    (event) => {
      if (composing || event.isComposing) return;
      const key = event.key.toLowerCase();
      if (
        !event.altKey &&
        (event.metaKey || event.ctrlKey) &&
        (key === "z" || key === "y")
      ) {
        const action = key === "y" || event.shiftKey ? "redo" : "undo";
        if (!history[action] || !formatEnabled(current.features, action))
          event.preventDefault();
        return;
      }
      if (event.key === "Escape" && linkTarget) {
        event.preventDefault();
        hideLink(true);
      } else if (event.key === "Escape" && tools) {
        event.preventDefault();
        closeTools();
      } else if (tools?.kind === "slash") {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          send(
            Message.MenuMoved({
              direction: event.key === "ArrowDown" ? 1 : -1,
            }),
          );
        } else if (event.key === "Enter") {
          event.preventDefault();
          send(Message.MenuPicked({}));
        } else if (
          toolbarMenu &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey
        ) {
          if (event.key === "Backspace") {
            event.preventDefault();
            toolbarMenu.query = toolbarMenu.query.slice(0, -1);
            syncTools();
          } else if (event.key.length === 1) {
            event.preventDefault();
            toolbarMenu.query = (toolbarMenu.query + event.key).slice(0, 40);
            syncTools();
          }
        }
      }
    },
    options,
  );
  node.addEventListener(
    "compositionstart",
    () => {
      composing = true;
      setSlashHint(null);
    },
    options,
  );
  const finishedComposition = Stream.fromEventListener(
    node,
    "compositionend",
  ).pipe(Stream.map(() => ({ _tag: "CompositionEnded" as const })));
  node.addEventListener(
    "paste",
    (event) => {
      event.preventDefault();
      if (editable() && !composing) {
        slashText = undefined;
        const text = event.clipboardData?.getData("text/plain");
        if (text) document.execCommand("insertText", false, text);
        publish();
      }
    },
    options,
  );
  node.addEventListener("drop", (event) => event.preventDefault(), options);
  node.addEventListener(
    "beforeinput",
    (event) => {
      if (
        event.inputType === "insertText" &&
        event.data === "/" &&
        !event.isComposing &&
        !composing &&
        editable() &&
        canOpenSlash() &&
        selection?.rangeCount
      ) {
        openingSlash =
          emptySlashLine(node, selection.getRangeAt(0)) !== undefined;
      }
      if (
        event.cancelable &&
        !event.isComposing &&
        !composing &&
        replacement === undefined &&
        editable() &&
        ((event.inputType === "insertText" &&
          event.data === " " &&
          current.features?.shortcuts !== false &&
          ((formatEnabled(current.features, "taskList") &&
            matchTask(node, selection)) ||
            insertBlockShortcut(node, selection, current.features))) ||
          (event.inputType === "deleteContentBackward" &&
            (mergeWithHeading(node, selection) ||
              exitEmptyListItem(node, selection))) ||
          (event.inputType === "insertParagraph" &&
            continueTask(node, selection)))
      ) {
        event.preventDefault();
        syncTasks();
        syncSelection();
        publish();
        return;
      }
      switch (event.inputType) {
        case "formatBold":
          if (!formatEnabled(current.features, "bold")) event.preventDefault();
          break;
        case "formatItalic":
          if (!formatEnabled(current.features, "italic"))
            event.preventDefault();
          break;
        case "formatStrikeThrough":
          if (!formatEnabled(current.features, "strike"))
            event.preventDefault();
          break;
        default:
          if (event.inputType.startsWith("format")) event.preventDefault();
      }
    },
    options,
  );

  yield* Stream.merge(
    Stream.map(changes, (args) => ({ _tag: "Args" as const, args })),
    finishedComposition,
  ).pipe(
    Stream.runForEach(
      Effect.fnUntraced(function* (change) {
        if (change._tag === "CompositionEnded") {
          composing = false;
          if (replacement !== undefined) yield* replace(replacement);
          else publish();
          return;
        }
        const previous = current;
        current = change.args;
        if (
          previous.features !== current.features ||
          previous.slashItems !== current.slashItems
        ) {
          syncTools();
          syncCodeBlocks();
        }
        if (
          previous.disabled !== current.disabled ||
          previous.headingLabels.some(
            (label, index) => label !== current.headingLabels[index],
          )
        )
          syncHeadingPlaceholders();
        if (
          previous.disabled !== current.disabled ||
          previous.taskLabel !== current.taskLabel
        ) {
          syncTasks();
          syncCodeBlocks();
          updateHistory();
          if (!editable()) closeTools();
        }
        if (previous.value !== current.value) {
          const acknowledged = pending.indexOf(current.value);
          if (acknowledged >= 0) pending.splice(0, acknowledged + 1);
          else if (composing) replacement = current.value;
          else yield* replace(current.value);
        }
        if (
          !current.request ||
          current.request.serial === previous.request?.serial ||
          !editable() ||
          composing ||
          !selection
        )
          return;

        const { action } = current.request;
        if (action._tag === "SetCodeLanguage") {
          if (current.features?.codeLanguage === false) return;
          const block = Array.from(node.querySelectorAll("pre")).find(
            (block) => codeBlockIds.get(block) === action.id,
          );
          if (!block) return;
          // The info string needs a language token before its metadata.
          const language =
            action.language || (block.dataset.meta ? "plaintext" : "");
          if (language) block.dataset.language = language;
          else delete block.dataset.language;
          publish();
          return;
        }

        const editedLink = linkTarget;
        if (action._tag === "CloseLink" || action._tag === "SetLink") {
          applyingLink = true;
          hideLink(true);
        }
        node.focus({ preventScroll: true });
        if (savedRange && inside(savedRange)) {
          selection.removeAllRanges();
          selection.addRange(savedRange);
        } else if (!selection.rangeCount || !inside(selection.getRangeAt(0))) {
          selection.collapse(node, node.childNodes.length);
        }
        applyingLink = false;
        if (!selection.rangeCount) return;
        const range = selection.getRangeAt(0);
        if (action._tag === "CloseLink") return;
        if (action._tag === "ToggleMenu") {
          if (!canOpenToolbarMenu(action.trigger)) return;
          if (toolbarMenu?.trigger === action.trigger) {
            closeTools();
            return;
          }
          const code = closest(range.startContainer, "code,pre");
          if (!code || !node.contains(code)) {
            hideLink(true);
            slashText = undefined;
            toolbarMenu = { trigger: action.trigger, query: "" };
            syncTools();
          }
          return;
        }
        if (action._tag === "InsertVariable") {
          if (!action.fromSlash && !toolbarMenu) return;
          const marker = action.fromSlash ? slashRange(range) : range;
          if (
            !marker ||
            !current.slashItems.some(
              (item) => item._tag === "Variable" && item.key === action.key,
            )
          )
            return;
          closeTools();
          selection.removeAllRanges();
          selection.addRange(marker);
          document.execCommand("insertText", false, `{{${action.key}}}`);
        }
        if (action._tag === "OpenLink") {
          if (formatEnabled(current.features, "link"))
            openLink(range, linkAt(range), true);
          return;
        }
        if (action._tag === "SetLink") {
          if (!editedLink || !formatEnabled(current.features, "link")) return;
          const target = editedLink.range;
          if (editedLink.anchor && node.contains(editedLink.anchor))
            target.selectNodeContents(editedLink.anchor);
          selection.removeAllRanges();
          selection.addRange(target);
          applyingLink = true;
          if (action.href === null) document.execCommand("unlink");
          else if (!target.collapsed) {
            document.execCommand("createLink", false, action.href);
            selection.collapseToEnd();
          } else {
            const link = document.createElement("a");
            link.setAttribute("href", action.href);
            link.textContent = action.href;
            document.execCommand("insertHTML", false, link.outerHTML);
          }
          dismissedLink = selection.rangeCount
            ? linkAt(selection.getRangeAt(0))
            : undefined;
          applyingLink = false;
        }
        if (action._tag === "Format") {
          const { format } = action;
          if (!formatEnabled(current.features, format)) return;
          if (toolbarMenu) closeTools();
          if (action.fromSlash) {
            const marker = slashRange(range);
            const block = getBlockMarkup(format);
            if (!marker || !block) return;
            slashText = undefined;
            selection.removeAllRanges();
            selection.addRange(marker);
            document.execCommand("insertHTML", false, blockMarkup[block]);
          } else if (format === "code") toggleCode(node, selection, range);
          else if (format === "taskList") toggleTaskList(node, selection);
          else if (
            format !== "link" &&
            ((format !== "undo" && format !== "redo") || history[format])
          ) {
            const [command, argument] = browserCommands[format];
            // Native editing commands preserve the browser's undo transaction.
            document.execCommand(command, false, argument);
          }
        }
        syncTasks();
        syncSelection();
        updateHistory();
        publish();
      }),
    ),
  );
});
