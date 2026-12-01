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
import { EmailComposer } from "./email-composer";
import { richTextFromString } from "@/lib/rich-text/model";
import type { RichTextVariable } from "@/lib/rich-text/schema";

afterEach(cleanup);

describe("document-style Email Composer", () => {
  it("continuously previews native JSON through React Email without an export button", async () => {
    const onChange = vi.fn();
    const props = {
      label: "Email message",
      value: richTextFromString(""),
      onChange,
    };
    const { rerender } = render(<EmailComposer {...props} />);
    const input = await screen.findByRole("textbox", { name: "Email message" });
    fireEvent.paste(input, {
      clipboardData: {
        getData: (type: string) =>
          type === "text/plain" ? "Hello Welcome" : "",
      },
    });
    await waitFor(() => expect(onChange).toHaveBeenCalled());
    const next = onChange.mock.calls.at(-1)![0];
    expect(next.type).toBe("doc");
    expect(next).not.toHaveProperty("version");
    expect(next).not.toHaveProperty("elements");
    expect(next).not.toHaveProperty("blocks");
    rerender(<EmailComposer {...props} value={next} />);
    await waitFor(() =>
      expect(
        screen.getByTitle("Email preview").getAttribute("srcdoc"),
      ).toContain("Hello Welcome"),
    );
    expect(screen.queryByRole("button", { name: "Export email" })).toBeNull();
    expect(
      screen.getByRole("textbox", { name: "Plain-text email" }),
    ).toHaveProperty("value", expect.stringContaining("Hello Welcome"));
  });
  it("escapes variable samples and refreshes when samples change", async () => {
    const props = {
      label: "Email message",
      value: {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "mention",
                attrs: { id: "firstName", label: "First name" },
              },
            ],
          },
        ],
      },
      onChange: vi.fn(),
      variables: [
        { key: "firstName", label: "First name", type: "text", sample: "Alex" },
      ] satisfies RichTextVariable[],
    };
    const { rerender } = render(<EmailComposer {...props} />);
    await waitFor(() =>
      expect(
        screen.getByRole("textbox", { name: "Plain-text email" }),
      ).toHaveProperty("value", expect.stringContaining("Alex")),
    );
    rerender(
      <EmailComposer
        {...props}
        variables={[
          { ...props.variables[0]!, sample: "<img src=x onerror=alert(1)>" },
        ]}
      />,
    );
    await waitFor(() => {
      const html = screen.getByTitle("Email preview").getAttribute("srcdoc");
      expect(html).toContain("&lt;img");
      expect(html).not.toContain("<img");
      expect(html).not.toContain("{{firstName}}");
    });
  });
});
