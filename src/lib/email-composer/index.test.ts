// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { Editor } from "@tiptap/core";
import { Effect } from "effect";
import { emailComposerExtensions, exportEmail } from "./index";

describe("React Email composer export", () => {
  it.effect(
    "exports native Tiptap content through React Email without a canvas document",
    () =>
      Effect.acquireUseRelease(
        Effect.sync(
          () =>
            new Editor({
              element: document.createElement("div"),
              extensions: emailComposerExtensions,
              content: {
                type: "doc",
                content: [
                  {
                    type: "heading",
                    attrs: { level: 2 },
                    content: [{ type: "text", text: "Welcome" }],
                  },
                  {
                    type: "paragraph",
                    content: [
                      {
                        type: "text",
                        text: "Hello ",
                        marks: [{ type: "bold" }],
                      },
                      {
                        type: "mention",
                        attrs: { id: "firstName", label: "First name" },
                      },
                    ],
                  },
                  {
                    type: "paragraph",
                    content: [
                      {
                        type: "text",
                        text: "Account",
                        marks: [
                          {
                            type: "link",
                            attrs: { href: "https://example.com/account" },
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            }),
        ),
        (editor) =>
          Effect.gen(function* () {
            const result = yield* exportEmail({ editor });
            expect(result.html).toContain("Welcome");
            expect(result.html).toContain("https://example.com/account");
            expect(result.html).toContain("{{firstName}}");
            expect(result.text).toContain("Hello {{firstName}}");
            expect(editor.getJSON().type).toBe("doc");
            expect(editor.getJSON()).not.toHaveProperty("elements");
          }),
        (editor) => Effect.sync(() => editor.destroy()),
      ),
  );
});
