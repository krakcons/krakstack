// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "@effect/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { KrakstackProvider } from "@/components/krakstack-provider/react";
import { CopyButton } from "./react";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("announces a clipboard rejection and permits retry", async () => {
  const writeText = vi
    .fn<(text: string) => Promise<void>>()
    .mockRejectedValueOnce(new Error("denied"))
    .mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const onCopyError = vi.fn<(cause: Error) => void>();
  render(<CopyButton value="example" onCopyError={onCopyError} />);
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => expect(onCopyError).toHaveBeenCalledOnce());
  expect(screen.getByRole("status").textContent).toContain("Copy failed");
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toContain("Copied"),
  );
  expect(writeText).toHaveBeenLastCalledWith("example");
});

it("handles an unavailable clipboard without throwing from the click callback", async () => {
  vi.stubGlobal("navigator", {});
  const onCopyError = vi.fn<(cause: Error) => void>();
  render(<CopyButton value="example" onCopyError={onCopyError} />);
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => expect(onCopyError).toHaveBeenCalledOnce());
});

it("announces successful copies without renaming the button, then clears the status", async () => {
  vi.useFakeTimers();
  const writeText = vi
    .fn<(text: string) => Promise<void>>()
    .mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const onCopied = vi.fn<() => void>();

  render(
    <CopyButton
      value="bun run dev"
      valueDescription="development command"
      onCopied={onCopied}
      resetDelay={500}
    />,
  );
  const button = screen.getByRole("button", {
    name: "Copy development command",
  });
  const status = screen.getByRole("status");
  expect(writeText).not.toHaveBeenCalled();

  await act(async () => {
    fireEvent.click(button);
  });

  expect(writeText).toHaveBeenCalledExactlyOnceWith("bun run dev");
  expect(onCopied).toHaveBeenCalledOnce();
  expect(status.textContent).toBe("Copied: development command");
  expect(screen.getByRole("button", { name: "Copy development command" })).toBe(
    button,
  );

  await act(async () => {
    vi.advanceTimersByTime(500);
  });
  expect(status.textContent).toBe("");
});

it("uses the provider locale unless overridden, with exact overrides ahead of base-language overrides", async () => {
  const writeText = vi
    .fn<(text: string) => Promise<void>>()
    .mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });

  render(
    <KrakstackProvider locale="fr">
      <CopyButton value="exemple" />
      <CopyButton
        value="example"
        locale="en-CA"
        messages={{
          en: { copy: "Copy value", copied: "Saved" },
          "en-CA": { copy: "Copy text" },
        }}
      />
    </KrakstackProvider>,
  );
  expect(screen.getByRole("button", { name: "Copier" })).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Copy text" }));
  await waitFor(() =>
    expect(
      screen.getAllByRole("status").map((status) => status.textContent),
    ).toContain("Saved"),
  );
});
