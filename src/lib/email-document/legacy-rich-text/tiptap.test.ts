// @vitest-environment jsdom
// Frozen legacy format coverage for the deprecated canvas Email Editor.
import { describe, expect, it } from "@effect/vitest";
import { Editor } from "@tiptap/core";
import { closeHistory } from "@tiptap/pm/history";
import { Option } from "effect";
import {
  fromTiptapDocument,
  richTextExtensions,
  toTiptapDocument,
  type RichTextEditingOptions,
} from "./tiptap";
import { richTextFromString, richTextPlainText } from "./model";
import type { RichTextDocument } from "./schema";

const withEditor = (
  value: RichTextDocument,
  run: (editor: Editor) => void,
  options: RichTextEditingOptions = {},
) => {
  const editor = new Editor({
    element: document.createElement("div"),
    extensions: richTextExtensions(options),
    content: toTiptapDocument(value, options.singleLine),
  });
  try {
    run(editor);
  } finally {
    editor.destroy();
  }
};
const read = (editor: Editor) =>
  Option.getOrThrow(fromTiptapDocument(editor.state.doc));

describe("Tiptap rich-text adapter", () => {
  it("round trips version 1 blocks, all marks, safe links, atomic variables and empty blocks", () => {
    const value: RichTextDocument = {
      version: 1,
      blocks: [
        {
          type: "heading",
          content: [
            {
              type: "text",
              text: "Hello",
              marks: {
                bold: true,
                italic: true,
                underline: true,
                href: "https://example.com",
              },
            },
          ],
        },
        {
          type: "paragraph",
          content: [
            { type: "variable", key: "firstName", marks: { bold: true } },
          ],
        },
        { type: "bullet", content: [{ type: "text", text: "One" }] },
        {
          type: "numbered",
          content: [
            {
              type: "text",
              text: "Two",
              marks: { href: "mailto:hello@example.com" },
            },
          ],
        },
        { type: "paragraph", content: [] },
      ],
    };
    withEditor(value, (editor) => expect(read(editor)).toStrictEqual(value));
  });

  it("formats a selection and preserves marks for subsequent typing with native history", () => {
    withEditor(richTextFromString("Hello"), (editor) => {
      editor.commands.setTextSelection({ from: 1, to: 6 });
      editor.commands.toggleBold();
      expect(read(editor).blocks[0]?.content[0]?.marks?.bold).toBe(true);
      editor.commands.undo();
      expect(read(editor)).toEqual(richTextFromString("Hello"));
      editor.commands.redo();
      expect(read(editor).blocks[0]?.content[0]?.marks?.bold).toBe(true);
      editor.commands.setTextSelection(6);
      editor.commands.toggleItalic();
      editor.commands.insertContent("!");
      expect(read(editor).blocks[0]?.content.at(-1)?.marks?.italic).toBe(true);
    });
  });

  it("inserts and deletes variables atomically and restores them on undo", () => {
    withEditor(richTextFromString("Hi NAME!"), (editor) => {
      editor.commands.setTextSelection({ from: 4, to: 8 });
      editor.commands.insertContent({
        type: "variable",
        attrs: { key: "firstName" },
      });
      expect(richTextPlainText(read(editor))).toBe("Hi {{firstName}}!");
      editor.view.dispatch(closeHistory(editor.state.tr));
      editor.commands.setNodeSelection(4);
      editor.commands.deleteSelection();
      expect(richTextPlainText(read(editor))).toBe("Hi !");
      editor.commands.undo();
      expect(richTextPlainText(read(editor))).toBe("Hi {{firstName}}!");
      editor.commands.redo();
      expect(richTextPlainText(read(editor))).toBe("Hi !");
    });
  });

  it("rejects oversized edits without changing the document and counts serialized variable tokens", () => {
    let invalid = false;
    let limit = 200;
    withEditor(
      richTextFromString("x".repeat(200)),
      (editor) => {
        editor.commands.setTextSelection(201);
        editor.commands.insertContent({
          type: "variable",
          attrs: { key: "firstName" },
        });
        expect(invalid).toBe(true);
        expect(richTextPlainText(read(editor))).toBe("x".repeat(200));
        limit = 220;
        editor.commands.insertContent({
          type: "variable",
          attrs: { key: "firstName" },
        });
        expect(invalid).toBe(false);
        expect(richTextPlainText(read(editor))).toBe(
          `${"x".repeat(200)}{{firstName}}`,
        );
      },
      {
        maxLength: () => limit,
        onInvalid: (value) => {
          invalid = value;
        },
      },
    );
  });

  it("rejects unsafe links and invalid variables even in direct transactions", () => {
    withEditor(richTextFromString("Hello"), (editor) => {
      const unsafe = editor.schema.marks.link!.create({
        href: "javascript:alert(1)",
      });
      editor.view.dispatch(editor.state.tr.addMark(1, 6, unsafe));
      expect(read(editor)).toEqual(richTextFromString("Hello"));
      editor.commands.insertContent({
        type: "variable",
        attrs: { key: "<script>" },
      });
      expect(read(editor)).toEqual(richTextFromString("Hello"));
    });
  });

  it("keeps header mode unformatted and single-line while preserving variables", () => {
    const value: RichTextDocument = {
      version: 1,
      blocks: [
        {
          type: "heading",
          content: [{ type: "text", text: "Hi", marks: { bold: true } }],
        },
        { type: "bullet", content: [{ type: "variable", key: "firstName" }] },
      ],
    };
    withEditor(
      value,
      (editor) => {
        expect(read(editor)).toEqual({
          version: 1,
          blocks: [
            {
              type: "paragraph",
              content: [
                { type: "text", text: "Hi " },
                { type: "variable", key: "firstName" },
              ],
            },
          ],
        });
        editor.commands.keyboardShortcut("Enter");
        expect(read(editor).blocks).toHaveLength(1);
        editor.commands.splitBlock();
        expect(read(editor).blocks).toHaveLength(1);
      },
      { singleLine: true },
    );
  });

  it("rejects document schema limits independently of an optional text limit", () => {
    withEditor(richTextFromString("x"), (editor) => {
      editor.view.dispatch(editor.state.tr.insertText("x".repeat(20000), 2));
      expect(richTextPlainText(read(editor))).toBe("x");
      const blocks = Array.from({ length: 101 }, () =>
        editor.schema.nodes.paragraph!.create(),
      );
      editor.view.dispatch(
        editor.state.tr.replaceWith(0, editor.state.doc.content.size, blocks),
      );
      expect(read(editor).blocks).toHaveLength(1);
    });
  });
});
