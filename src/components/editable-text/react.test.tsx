// @vitest-environment jsdom
import { describe, expect, it } from "@effect/vitest";
import type { MessageLog } from "effect/ui";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";
import { ModelMessageLogContext } from "@/lib/effect-ui-adapter/use-model";
import { EditableText } from "./react";

afterEach(cleanup);

describe("EditableText", () => {
  it("records model updates through the provider without a logging prop", async () => {
    const record = vi.fn<MessageLog.MessageLog["record"]>();
    render(
      <ModelMessageLogContext.Provider value={{ enabled: true, record }}>
        <EditableText value="Original" label="Name" onSave={vi.fn()} />
      </ModelMessageLogContext.Provider>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Edit Name" }));
    });
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({
        _tag: "Update",
        message: expect.objectContaining({ _tag: "Opened" }),
      }),
    );
  });

  it("does not interpret IME composition keys as save or cancel", async () => {
    const save = vi.fn();
    render(<EditableText value="Original" label="Name" onSave={save} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "Composing" } });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Escape", isComposing: true });
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox")).toBe(input);
  });
  it("focuses the draft, discards on Escape, and restores trigger focus", async () => {
    const save = vi.fn();
    render(<EditableText value="Original" label="Name" onSave={save} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(document.activeElement).toBe(input);
    fireEvent.change(input, { target: { value: "Uncommitted" } });
    await act(async () => {
      fireEvent.keyDown(input, { key: "Escape" });
    });
    expect(screen.getByRole("button").textContent).toBe("Original");
    expect(document.activeElement).toBe(screen.getByRole("button"));
    expect(save).not.toHaveBeenCalled();
  });

  it("keeps a rejected draft and saves on Enter without submitting its parent", async () => {
    const save = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error("validation"))
      .mockResolvedValue(undefined);
    const submit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const Example = () => {
      const [value, setValue] = useState("Original");
      return (
        <form onSubmit={submit}>
          <EditableText
            value={value}
            label="Name"
            onSave={async (next) => {
              await save();
              setValue(next);
            }}
          />
        </form>
      );
    };
    render(<Example />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Updated" },
    });
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toContain(
        "Could not save",
      ),
    );
    expect(screen.getByRole("textbox").getAttribute("value")).toBe("Updated");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
    expect(screen.getByRole("button").textContent).toBe("Updated");
    expect(submit).not.toHaveBeenCalled();
  });

  it("blocks editing and cancellation while saving the exact draft", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    const save = vi.fn(() => promise);
    render(<EditableText value="Original" label="Name" onSave={save} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Edit Name" }));
    });
    const input = screen.getByRole("textbox", { name: "Name" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(save).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "  Updated  " } });
    fireEvent.blur(input);
    expect(save).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.keyDown(input, { key: "Enter" });
    });
    expect(save).toHaveBeenCalledExactlyOnceWith("  Updated  ");
    expect(input).toHaveProperty("disabled", true);

    const cancel = screen.getByRole("button", { name: "Cancel" });
    expect(cancel).toHaveProperty("disabled", true);
    fireEvent.click(cancel);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.getByRole("textbox")).toBe(input);

    resolve();
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole("button", { name: "Edit Name" }),
      ),
    );
  });
});
