/** @deprecated Frozen adapter for the deprecated canvas Email Editor only. */
import { Extension, Node, type JSONContent } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import { Option, Schema } from "effect";
import {
  RichTextBlockKind,
  RichTextDocument,
  RichTextLink,
  type RichTextInline,
  type RichTextMarks,
  type RichTextVariable,
} from "./schema";
import { richTextPlainText } from "./model";

/** Only this adapter knows about Tiptap; persisted documents remain version 1. */
export const toTiptapDocument = (
  value: RichTextDocument,
  singleLine = false,
): JSONContent => {
  const blocks = singleLine
    ? [
        {
          type: "paragraph",
          content: value.blocks.flatMap((block, index) => [
            ...(index
              ? [{ type: "text", text: " " } satisfies RichTextInline]
              : []),
            ...block.content.map((inline): RichTextInline =>
              inline.type === "text"
                ? { type: "text", text: inline.text.replace(/[\r\n]+/g, " ") }
                : { type: "variable", key: inline.key },
            ),
          ]),
        },
      ]
    : value.blocks;
  return {
    type: "doc",
    content: blocks.map((block) => ({
      type: "paragraph",
      attrs: { kind: block.type },
      content: block.content
        .filter((inline) => inline.type !== "text" || inline.text.length > 0)
        .map((inline) => {
          const marks: NonNullable<JSONContent["marks"]> = [];
          if (inline.marks?.bold) marks.push({ type: "bold" });
          if (inline.marks?.italic) marks.push({ type: "italic" });
          if (inline.marks?.underline) marks.push({ type: "underline" });
          if (inline.marks?.href)
            marks.push({ type: "link", attrs: { href: inline.marks.href } });
          return inline.type === "text"
            ? { type: "text", text: inline.text, marks }
            : { type: "variable", attrs: { key: inline.key }, marks };
        }),
    })),
  };
};

export const fromTiptapDocument = (doc: ProseMirrorNode) => {
  const blocks: unknown[] = [];
  doc.forEach((block) => {
    const content: unknown[] = [];
    block.forEach((inline) => {
      let marks: RichTextMarks = {};
      for (const mark of inline.marks) {
        if (mark.type.name === "bold") marks = { ...marks, bold: true };
        if (mark.type.name === "italic") marks = { ...marks, italic: true };
        if (mark.type.name === "underline")
          marks = { ...marks, underline: true };
        if (mark.type.name === "link")
          marks = { ...marks, href: mark.attrs.href };
      }
      const value = inline.isText
        ? { type: "text", text: inline.text }
        : { type: inline.type.name, key: inline.attrs.key };
      content.push(Object.keys(marks).length ? { ...value, marks } : value);
    });
    blocks.push({ type: block.attrs.kind, content });
  });
  return Schema.decodeUnknownOption(RichTextDocument)({ version: 1, blocks });
};

export type RichTextEditingOptions = {
  singleLine?: boolean;
  maxLength?: () => number | undefined;
  variables?: () => readonly RichTextVariable[];
  onInvalid?: (invalid: boolean) => void;
};

const SingleLineDocument = RichTextDocument.check(
  Schema.makeFilter(
    (value) =>
      value.blocks.length === 1 &&
      value.blocks.every(
        (block) =>
          block.type === "paragraph" &&
          block.content.every(
            (inline) =>
              !inline.marks &&
              (inline.type !== "text" || !/[\r\n]/.test(inline.text)),
          ),
      ),
  ),
).annotate({ identifier: "SingleLineRichTextDocument" });

export const richTextExtensions = ({
  singleLine = false,
  maxLength = () => undefined,
  variables = () => [],
  onInvalid = () => {},
}: RichTextEditingOptions = {}) => [
  StarterKit.configure({
    blockquote: false,
    bulletList: false,
    code: false,
    codeBlock: false,
    dropcursor: false,
    gapcursor: false,
    hardBreak: false,
    heading: false,
    horizontalRule: false,
    listItem: false,
    listKeymap: false,
    orderedList: false,
    paragraph: false,
    strike: false,
    trailingNode: false,
    bold: singleLine ? false : {},
    italic: singleLine ? false : {},
    underline: singleLine ? false : {},
    link: singleLine
      ? false
      : {
          openOnClick: false,
          autolink: false,
          linkOnPaste: false,
          isAllowedUri: (url) => Schema.is(RichTextLink)(url),
          HTMLAttributes: { class: "underline" },
        },
    undoRedo: { depth: 100 },
  }),
  // Flat blocks deliberately match the existing document format: no nested lists.
  Node.create({
    name: "paragraph",
    group: "block",
    content: "inline*",
    marks: singleLine ? "" : "_",
    addAttributes: () => ({ kind: { default: "paragraph" } }),
    parseHTML: () => [{ tag: "p" }],
    renderHTML: ({ node }) => {
      const kind = Schema.decodeUnknownSync(RichTextBlockKind)(node.attrs.kind);
      if (kind === "heading")
        return ["h2", { class: "text-xl font-semibold" }, 0];
      return [
        "div",
        {
          "data-rich-kind": kind,
          style:
            kind === "bullet" || kind === "numbered"
              ? `display:list-item;margin-left:1.5em;list-style-type:${kind === "bullet" ? "disc" : "decimal"}`
              : null,
        },
        0,
      ];
    },
    addKeyboardShortcuts() {
      return {
        Enter: () => {
          if (singleLine) return true;
          const { $from } = this.editor.state.selection;
          if (
            !$from.parent.content.size &&
            $from.parent.attrs.kind !== "paragraph"
          )
            return this.editor.commands.updateAttributes("paragraph", {
              kind: "paragraph",
            });
          return this.editor.commands.splitBlock();
        },
        "Shift-Enter": () => singleLine || this.editor.commands.splitBlock(),
      };
    },
  }),
  Node.create({
    name: "variable",
    group: "inline",
    inline: true,
    atom: true,
    selectable: true,
    addAttributes: () => ({ key: { default: null } }),
    renderText: ({ node }) => `{{${node.attrs.key}}}`,
    renderHTML: ({ node }) => {
      const key = Schema.decodeUnknownSync(Schema.String)(node.attrs.key);
      return [
        "span",
        {
          "data-rich-variable": key,
          contenteditable: "false",
          class:
            "inline-block rounded bg-indigo-50 px-1.5 font-mono text-[0.85em] text-indigo-800 select-all",
        },
        `{{${variables().find((variable) => variable.key === key)?.label ?? key}}}`,
      ];
    },
  }),
  Extension.create({
    name: "richTextValidation",
    addProseMirrorPlugins: () => [
      new Plugin({
        filterTransaction: (transaction) => {
          if (!transaction.docChanged) return true;
          const decoded = fromTiptapDocument(transaction.doc);
          const limit = maxLength();
          const valid =
            Option.isSome(decoded) &&
            (!singleLine || Schema.is(SingleLineDocument)(decoded.value)) &&
            (limit === undefined ||
              richTextPlainText(decoded.value).length <= limit);
          onInvalid?.(!valid);
          return valid;
        },
      }),
    ],
  }),
];
