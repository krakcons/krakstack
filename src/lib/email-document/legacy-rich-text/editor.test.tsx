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
import { RichTextEditor } from "./editor";
import { richTextFromString, richTextPlainText } from "./model";
import type { RichTextDocument } from "./schema";

afterEach(cleanup);

const paste = (element: HTMLElement, text: string) =>
  fireEvent.paste(element, {
    clipboardData: {
      getData: (type: string) =>
        type === "text/plain" ? text : "<b>Ignored HTML</b>",
    },
  });

describe("controlled Tiptap editor", () => {
  it("preserves history on controlled echoes and resets history on external replacements without emitting changes", async () => {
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
    expect(richTextPlainText(next)).toBe("New Hello");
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

  it("accepts plain-text multiline paste, never clipboard HTML", async () => {
    const onChange = vi.fn();
    render(
      <RichTextEditor
        label="Message"
        value={richTextFromString("")}
        onChange={onChange}
      />,
    );
    paste(
      await screen.findByRole("textbox", { name: "Message" }),
      "One\n<b>Two</b>",
    );
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    const next = onChange.mock.calls[0]![0];
    expect(richTextPlainText(next)).toBe("One\n<b>Two</b>");
    expect(next.blocks).toHaveLength(2);
    expect(next.blocks[1].content[0].marks).toBeUndefined();
  });

  it("preserves header history when the host reconstructs an equivalent document", async () => {
    const onChange = vi.fn();
    const props = {
      label: "Subject",
      value: richTextFromString("Hello"),
      onChange,
      singleLine: true,
    };
    const { rerender } = render(<RichTextEditor {...props} />);
    paste(await screen.findByRole("textbox", { name: "Subject" }), "New ");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    // Hosts may serialize headers as strings and reconstruct different inline
    // boundaries or explicitly false marks. Neither is a document replacement.
    rerender(
      <RichTextEditor
        {...props}
        value={{
          version: 1,
          blocks: [
            {
              type: "paragraph",
              content: [
                { type: "text", text: "New ", marks: { bold: false } },
                { type: "text", text: "Hello" },
              ],
            },
          ],
        }}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Undo" }).hasAttribute("disabled"),
    ).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("keeps paste guards active after validation errors and changing length limits", async () => {
    const onChange = vi.fn();
    const value = richTextFromString("Hello");
    const { rerender } = render(
      <RichTextEditor
        label="Message"
        value={value}
        onChange={onChange}
        maxLength={5}
      />,
    );
    const input = await screen.findByRole("textbox", { name: "Message" });
    paste(input, "!");
    await screen.findByRole("alert");
    expect(input.textContent).toBe("Hello");
    expect(onChange).not.toHaveBeenCalled();
    rerender(
      <RichTextEditor
        label="Message"
        value={value}
        onChange={onChange}
        maxLength={10}
      />,
    );
    paste(input, "Hi ");
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("updates disabled state and locale without emitting document changes", async () => {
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
    paste(input, "Ignored");
    expect(input.textContent).toBe("Hello");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("updates variable labels without changing their stored keys", async () => {
    const onChange = vi.fn();
    const value = {
      version: 1,
      blocks: [
        {
          type: "paragraph",
          content: [{ type: "variable", key: "firstName" }],
        },
      ],
    } satisfies RichTextDocument;
    const variable = {
      key: "firstName",
      type: "text",
      sample: "Alex",
    } as const;
    const { rerender } = render(
      <RichTextEditor
        label="Message"
        value={value}
        onChange={onChange}
        variables={[{ ...variable, label: "First name" }]}
      />,
    );
    const input = await screen.findByRole("textbox", { name: "Message" });
    expect(input.textContent).toBe("{{First name}}");
    rerender(
      <RichTextEditor
        label="Message"
        value={value}
        onChange={onChange}
        locale="fr"
        variables={[{ ...variable, label: "Prénom" }]}
      />,
    );
    await waitFor(() => expect(input.textContent).toBe("{{Prénom}}"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
