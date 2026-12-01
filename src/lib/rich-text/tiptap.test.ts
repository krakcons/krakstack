// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { Editor, type JSONContent } from "@tiptap/core";
import { Schema } from "effect";
import { richTextExtensions, richTextValidation } from "./tiptap";
import { RichTextDocument } from "./schema";
import { richTextFromString, richTextPlainText } from "./model";

describe("native Tiptap documents", () => {
  it("uses standard heading, nested-list and mark nodes without custom envelopes", () => {
    const editor = new Editor({
      element: document.createElement("div"),
      extensions: richTextExtensions(),
      content: {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 2 },
            content: [
              { type: "text", text: "Hello", marks: [{ type: "bold" }] },
            ],
          },
          {
            type: "bulletList",
            content: [
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "One" }],
                  },
                  {
                    type: "orderedList",
                    content: [
                      {
                        type: "listItem",
                        content: [
                          {
                            type: "paragraph",
                            content: [{ type: "text", text: "Nested" }],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    });
    try {
      const value: JSONContent = editor.getJSON();
      expect(Schema.is(RichTextDocument)(value)).toBe(true);
      expect(value.type).toBe("doc");
      expect(value).not.toHaveProperty("version");
      expect(value).not.toHaveProperty("blocks");
      expect(value.content?.[1]?.type).toBe("bulletList");
      expect(value.content?.[1]?.content?.[0]?.content?.[1]?.type).toBe(
        "orderedList",
      );
      expect(richTextPlainText(value)).toContain("Nested");
    } finally {
      editor.destroy();
    }
  });

  it("round trips native mention variables and serialized token length limits", () => {
    let invalid = false;
    const editor = new Editor({
      element: document.createElement("div"),
      extensions: [
        ...richTextExtensions(),
        richTextValidation({
          maxLength: () => 20,
          onInvalid: (value) => {
            invalid = value;
          },
        }),
      ],
      content: richTextFromString("Hi "),
    });
    try {
      editor.commands.setTextSelection(4);
      editor.commands.insertContent({
        type: "mention",
        attrs: { id: "firstName", label: "First name" },
      });
      const value = editor.getJSON();
      expect(value.content?.[0]?.content?.[1]?.type).toBe("mention");
      expect(richTextPlainText(value)).toBe("Hi {{firstName}}");
      expect(richTextPlainText(value, { firstName: "Alex" })).toBe("Hi Alex");
      editor.commands.insertContent("too much text");
      expect(invalid).toBe(true);
      expect(editor.getJSON()).toEqual(value);
    } finally {
      editor.destroy();
    }
  });

  it("validates the native JSON boundary and rejects legacy documents and unsafe links", () => {
    expect(Schema.is(RichTextDocument)({ version: 1, blocks: [] })).toBe(false);
    expect(Schema.is(RichTextDocument)({ type: "paragraph" })).toBe(false);
    expect(
      Schema.is(RichTextDocument)({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Click",
                marks: [
                  { type: "link", attrs: { href: "javascript:alert(1)" } },
                ],
              },
            ],
          },
        ],
      }),
    ).toBe(false);
    const native = richTextFromString("Hello\nWorld");
    expect(Schema.decodeSync(RichTextDocument)(native)).toStrictEqual(native);
  });
});
