// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "@effect/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { CopyButton } from "./copy-button";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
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
