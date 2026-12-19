// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import {
  markdownCodeLanguages,
  markdownInputMessages,
  markdownMenuItems,
  markdownToolbarGroups,
  selectionToolbarEnabled,
} from "./index";
import { parseEditorMarkdown, serializeBlocks } from "./markdown";
import { readBlockShortcut } from "./shortcuts";
import { resolveMarkdownVariables } from "./variables";

describe("Markdown input", () => {
  it("filters toolbar groups independently from insertion actions", () => {
    const features = {
      toolbar: { history: false },
      selectionToolbar: false,
      formats: { quote: false },
      variables: false,
    };
    expect(markdownToolbarGroups(features, true).map(({ key }) => key)).toEqual(
      ["headings", "inline", "blocks"],
    );
    expect(selectionToolbarEnabled(features, false)).toBe(false);
    const items = markdownMenuItems(
      markdownInputMessages("en", undefined),
      [{ key: "first_name", label: "First name" }],
      features,
    );
    expect(items.map(({ label }) => label)).toContain("Heading 1");
    expect(items.map(({ label }) => label)).not.toContain("Quote");
    expect(items.map(({ label }) => label)).not.toContain("First name");
  });

  it("offers consumer code languages without dropping existing fence labels", () => {
    const languages = ["rust"];
    expect(markdownCodeLanguages("Plain text", languages, "custom")).toEqual([
      { value: "", label: "Plain text" },
      { value: "rust", label: "rust" },
      { value: "custom", label: "custom" },
    ]);
    expect(markdownCodeLanguages("Plain text", [], "plaintext")).toEqual([
      { value: "plaintext", label: "Plain text" },
    ]);
  });

  it("round-trips literal variable keys and resolves only text nodes", () => {
    const editor = document.createElement("div");
    editor.innerHTML =
      "<p>Hello <strong>{{first_name}}</strong>, {{missing_key}} and <code>{{first_name}}</code>.</p>";
    const value = serializeBlocks(editor);
    expect(value).toBe(
      "Hello **{{first_name}}**, {{missing_key}} and `{{first_name}}`.",
    );
    const { document: template } = parseEditorMarkdown(
      value + "\n\n```\n{{first_name}}\n```",
    );
    const filled = resolveMarkdownVariables(template, {
      first_name: "[literal](https://example.com)",
    });
    expect(filled.blocks).toMatchObject([
      {
        _tag: "Paragraph",
        content: [
          { _tag: "Text", value: "Hello " },
          {
            _tag: "Strong",
            content: [
              { _tag: "Text", value: "[literal](https://example.com)" },
            ],
          },
          { _tag: "Text", value: ", {{missing_key}} and " },
          { _tag: "InlineCode", value: "{{first_name}}" },
          { _tag: "Text", value: "." },
        ],
      },
      { _tag: "CodeBlock", value: "{{first_name}}" },
    ]);
  });
  it("recognizes complete block markers and preserves partial markers", () => {
    expect(readBlockShortcut("######")).toEqual({
      format: "heading",
      level: 6,
    });
    expect(readBlockShortcut("3)")).toEqual({
      format: "numberedList",
      start: 3,
    });
    expect(readBlockShortcut("[x]")).toEqual({
      format: "taskList",
      checked: true,
    });
    expect(readBlockShortcut(">")).toEqual({ format: "quote" });
    expect(readBlockShortcut("```")).toEqual({ format: "codeBlock" });
    expect(readBlockShortcut("---")).toEqual({ format: "divider" });
    expect(readBlockShortcut("## Heading")).toBeUndefined();
    expect(readBlockShortcut("[")).toBeUndefined();
  });
  it("recognizes unsupported documents before making them editable", () => {
    expect(
      parseEditorMarkdown("## Heading\n\n- **Bold** and `code`").supported,
    ).toBe(true);
    for (const source of [
      "| Header |\n| --- |\n| Cell |",
      "<p>Raw HTML</p>",
      "::Widget\ntext\n::",
    ]) {
      expect(parseEditorMarkdown(source).supported, source).toBe(false);
    }
  });

  it("serializes standard links, quotes, code blocks, dividers, and task items", () => {
    const editor = document.createElement("div");
    editor.innerHTML =
      '<blockquote><p><s>Old</s> <a href="/new" title="Next">New</a></p></blockquote>' +
      '<pre data-language="ts"><code>const n = 1;</code></pre><hr>' +
      '<ul><li><input type="checkbox" data-markdown-task checked><p>Done</p></li></ul>';
    const value = serializeBlocks(editor);
    expect(value).toBe(
      '> ~~Old~~ [New](/new "Next")\n\n```ts\nconst n = 1;\n```\n\n---\n\n- [x] Done',
    );
    expect(parseEditorMarkdown(value).supported).toBe(true);
  });

  it("keeps an empty task as a checkbox when reopened", () => {
    const editor = document.createElement("div");
    editor.innerHTML =
      '<ul><li><input type="checkbox" data-markdown-task><br></li></ul>';
    const source = serializeBlocks(editor);
    expect(parseEditorMarkdown(source).document.blocks[0]).toMatchObject({
      _tag: "List",
      items: [{ checked: { _tag: "Some", value: false } }],
    });
  });

  it("round-trips list structure, nested marks, hard breaks and code fences", () => {
    const editor = document.createElement("div");
    editor.innerHTML =
      "<h2>Title</h2><p><b>One <i>two</i></b><br>Next<br></p>" +
      "<ol start='4'><li><p><code>`literal`</code></p><ul><li>\u00a0Nested</li></ul></li></ol>";
    const value = serializeBlocks(editor);
    expect(value).toBe(
      "## Title\n\n**One *two***\\\nNext\n\n4. `` `literal` ``\n\n   - Nested",
    );
    expect(parseEditorMarkdown(value).supported).toBe(true);
  });

  it("keeps italic selections within words and merges adjacent marks", () => {
    const editor = document.createElement("div");
    editor.innerHTML =
      "<p>h<i>e</i><em>ll</em>o <b>wo</b><strong>rld</strong></p>";
    const value = serializeBlocks(editor);
    expect(value).toBe("h*ell*o **world**");
    expect(parseEditorMarkdown(value).document.blocks[0]).toMatchObject({
      _tag: "Paragraph",
      content: [
        { _tag: "Text", value: "h" },
        { _tag: "Emphasis", content: [{ _tag: "Text", value: "ell" }] },
        { _tag: "Text", value: "o " },
        { _tag: "Strong", content: [{ _tag: "Text", value: "world" }] },
      ],
    });
  });

  it("keeps typed URLs, addresses and directive-like text editable", () => {
    const editor = document.createElement("div");
    editor.innerHTML =
      "<p>::Widget</p><p>https://example.com www.example.com me@example.com</p>";
    const parsed = parseEditorMarkdown(serializeBlocks(editor));
    expect(parsed.supported).toBe(true);
    expect(parsed.document.blocks).toMatchObject([
      { _tag: "Paragraph", content: [{ _tag: "Text", value: "::Widget" }] },
      {
        _tag: "Paragraph",
        content: [
          {
            _tag: "Text",
            value: "https://example.com www.example.com me@example.com",
          },
        ],
      },
    ]);
  });
});
