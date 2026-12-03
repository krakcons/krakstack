// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { RichTextEditor, RichTextContent } from "./react";
import { richTextFromString } from "@/lib/rich-text/model";
import { renderToStaticMarkup } from "react-dom/server";
import type { Editor } from "@tiptap/core";

afterEach(cleanup);

const paste = (element: HTMLElement, text: string) =>
  fireEvent.paste(element, {
    clipboardData: {
      getData: (type: string) => (type === "text/plain" ? text : ""),
    },
  });

describe("native Tiptap controlled editor", () => {
  it("updates and removes the whole existing link when the caret is inside it", async () => {
    let editor: Editor | undefined;
    render(
      <RichTextEditor
        label="Message"
        value={{
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: "Account",
                  marks: [
                    {
                      type: "link",
                      attrs: { href: "https://example.com/old" },
                    },
                  ],
                },
              ],
            },
          ],
        }}
        onChange={vi.fn()}
        onReady={(ready) => {
          editor = ready;
        }}
      />,
    );
    await waitFor(() => expect(editor).toBeDefined());
    editor!.view.setProps({ handleScrollToSelection: () => true });
    editor!.commands.setTextSelection(3);
    fireEvent.click(screen.getByRole("button", { name: "Link" }));
    fireEvent.change(await screen.findByRole("textbox", { name: "Link URL" }), {
      target: { value: "https://example.com/new" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply link" }));
    await waitFor(() =>
      expect(
        screen.getByRole("link", { name: "Account" }).getAttribute("href"),
      ).toBe("https://example.com/new"),
    );
    editor!.commands.setTextSelection(3);
    fireEvent.click(screen.getByRole("button", { name: "Link" }));
    fireEvent.click(await screen.findByRole("button", { name: "Remove link" }));
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Account" })).toBeNull(),
    );
    expect(screen.getByRole("textbox", { name: "Message" }).textContent).toBe(
      "Account",
    );
  });
  it("emits editor.getJSON directly and preserves history on native controlled echoes", async () => {
    const onChange = vi.fn();
    const props = {
      label: "Message",
      value: richTextFromString("Hello"),
      onChange,
    };
    const { rerender } = render(<RichTextEditor {...props} />);
    const input = await screen.findByRole("textbox", { name: "Message" });
    expect(onChange).not.toHaveBeenCalled();
    paste(input, "New ");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    const next = onChange.mock.calls[0]![0];
    expect(next).toMatchObject({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
    expect(next).not.toHaveProperty("blocks");
    expect(next).not.toHaveProperty("version");
    rerender(<RichTextEditor {...props} value={next} />);
    expect(
      screen.getByRole("button", { name: "Undo" }).hasAttribute("disabled"),
    ).toBe(false);
    rerender(
      <RichTextEditor {...props} value={richTextFromString("Replacement")} />,
    );
    await waitFor(() => expect(input.textContent).toBe("Replacement"));
    expect(
      screen.getByRole("button", { name: "Undo" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("rejects oversized edits and respects changes to maxLength", async () => {
    const onChange = vi.fn();
    const props = {
      label: "Message",
      value: richTextFromString("Hello"),
      onChange,
    };
    const { rerender } = render(<RichTextEditor {...props} maxLength={5} />);
    const input = await screen.findByRole("textbox", { name: "Message" });
    paste(input, "!");
    await screen.findByRole("alert");
    expect(input.textContent).toBe("Hello");
    expect(onChange).not.toHaveBeenCalled();
    rerender(<RichTextEditor {...props} maxLength={10} />);
    paste(input, "Hi ");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("updates read-only state and French controls without changing content", async () => {
    const onChange = vi.fn();
    const props = {
      label: "Message",
      value: richTextFromString("Hello"),
      onChange,
    };
    const { rerender } = render(<RichTextEditor {...props} />);
    const input = await screen.findByRole("textbox", { name: "Message" });
    rerender(<RichTextEditor {...props} disabled locale="fr" />);
    expect(input.getAttribute("contenteditable")).toBe("false");
    expect(
      screen.getByRole("button", { name: "Gras" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("uses Tiptap's static renderer for native content with safely escaped resolved variables", () => {
    const html = renderToStaticMarkup(
      <RichTextContent
        value={{
          type: "doc",
          content: [
            {
              type: "paragraph",
              content: [{ type: "mention", attrs: { id: "firstName" } }],
            },
          ],
        }}
        values={{ firstName: "<script>unsafe()</script>" }}
      />,
    );
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
  });
});
