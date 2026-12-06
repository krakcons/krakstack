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
  const rejection = new Error("denied");
  const writeText = vi
    .fn<(text: string) => Promise<void>>()
    .mockRejectedValueOnce(rejection)
    .mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const onCopyError = vi.fn<(cause: Error) => void>();
  render(<CopyButton value="example" onCopyError={onCopyError} />);
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => expect(onCopyError).toHaveBeenCalledOnce());
  expect(onCopyError.mock.calls[0]?.[0]).toBe(rejection);
  expect(screen.getByRole("status").textContent).toContain("Copy failed");
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toContain("Copied"),
  );
  expect(writeText).toHaveBeenLastCalledWith("example");
});

it("delivers a pending write's failure to the latest callback with the current locale", async () => {
  const cause = Symbol("denied");
  const write = Promise.withResolvers<void>();
  const writeText = vi.fn(() => write.promise);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const original = vi.fn<(error: Error) => void>();
  const latest = vi.fn<(error: Error) => void>();
  const { rerender } = render(
    <CopyButton value="example" onCopyError={original} />,
  );
  fireEvent.click(screen.getByRole("button"));
  await waitFor(() => expect(writeText).toHaveBeenCalledOnce());

  rerender(<CopyButton value="example" locale="fr" onCopyError={latest} />);
  await act(async () => write.reject(cause));

  expect(original).not.toHaveBeenCalled();
  expect(latest).toHaveBeenCalledOnce();
  expect(latest.mock.calls[0]?.[0]).toMatchObject({
    message: "Échec de la copie",
    cause,
  });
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
