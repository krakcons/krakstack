// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import { fireEvent, within, waitFor } from "@testing-library/dom";
import { Effect, Exit, Scope } from "effect";
import { BrowserHost } from "effect/ui/html";
import { afterEach, beforeEach, vi } from "vitest";
import { richTextFromString } from "@/lib/rich-text/model";
import { RichTextEditor } from "./html";
import type { RichTextEditorSharedProps } from "./schema";

beforeEach(() => {
  vi.stubGlobal("CSS", { escape: (id: string) => id });
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    value: () => undefined,
    configurable: true,
  });
  Object.defineProperty(Range.prototype, "getClientRects", {
    value: () => [],
    configurable: true,
  });
  Object.defineProperty(Range.prototype, "getBoundingClientRect", {
    value: () => new DOMRect(),
    configurable: true,
  });
});

afterEach(async () => {
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  vi.unstubAllGlobals();
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  Reflect.deleteProperty(Range.prototype, "getClientRects");
  Reflect.deleteProperty(Range.prototype, "getBoundingClientRect");
});

describe("Effect UI Tiptap editor", () => {
  it("uses toolbar choices to format text and insert a variable", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    try {
      const props = {
        label: "Message",
        value: richTextFromString("Hello"),
        variables: [
          { key: "name", label: "Name", type: "text" as const, sample: "Ada" },
        ],
      };
      const changes: (typeof props.value)[] = [];
      const root = await Effect.runPromise(
        BrowserHost.mountEffect(RichTextEditor, props, host, {
          onEmit: ({ value }) => {
            changes.push(value);
          },
        }).pipe(Scope.provide(scope)),
      );
      const view = within(host);
      await view.findByRole("textbox", { name: "Message" });
      const block = view.getByRole("combobox", { name: "Paragraph" });
      await waitFor(() => expect(block.hasAttribute("disabled")).toBe(false));
      fireEvent.keyDown(block, { key: "ArrowDown" });
      const heading = await view.findByRole("option", { name: "Heading" });
      fireEvent.click(heading);
      await waitFor(() =>
        expect(changes[0]?.content?.[0]?.type).toBe("heading"),
      );
      root.setProps({ ...props, value: changes[0]! });
      fireEvent.click(view.getByRole("button", { name: "Insert variable" }));
      const variable = await view.findByRole("menuitem", { name: "Name" });
      fireEvent.click(variable);
      await waitFor(() =>
        expect(changes[1]?.content?.[0]?.content).toContainEqual(
          expect.objectContaining({ type: "mention" }),
        ),
      );
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      host.remove();
    }
  });

  it("edits the controlled document, preserves echo history and unmounts the editor", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const scope = Scope.makeUnsafe();
    try {
      const props: RichTextEditorSharedProps = {
        label: "Message",
        value: richTextFromString("Hello"),
      };
      const changes: (typeof props.value)[] = [];
      const root = await Effect.runPromise(
        BrowserHost.mountEffect(RichTextEditor, props, host, {
          onEmit: ({ value }) => {
            changes.push(value);
          },
        }).pipe(Scope.provide(scope)),
      );
      const view = within(host);
      const editor = await view.findByRole("textbox", { name: "Message" });
      fireEvent.paste(editor, {
        clipboardData: {
          getData: (type: string) => (type === "text/plain" ? "World " : ""),
        },
      });
      await waitFor(() => expect(changes).toHaveLength(1));
      expect(changes[0]).toMatchObject({ type: "doc" });
      root.setProps({ ...props, value: changes[0]! });
      await waitFor(() =>
        expect(
          view.getByRole("button", { name: "Undo" }).hasAttribute("disabled"),
        ).toBe(false),
      );
      fireEvent.click(view.getByRole("button", { name: "Undo" }));
      await waitFor(() => expect(editor.textContent).toBe("Hello"));
      root.setProps({
        ...props,
        value: richTextFromString("Replacement"),
        disabled: true,
      });
      await waitFor(() => expect(editor.textContent).toBe("Replacement"));
      expect(editor.getAttribute("contenteditable")).toBe("false");
    } finally {
      await Effect.runPromise(Scope.close(scope, Exit.void));
      expect(host.childNodes.length).toBe(0);
      host.remove();
    }
  });
});
