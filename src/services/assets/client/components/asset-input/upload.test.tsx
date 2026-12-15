// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { AssetInput, type AssetPublication } from "./react";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const selectFile = (file: File) => {
  const input = screen
    .getByRole("group", { name: "Assets" })
    .querySelector('input[type="file"]');
  if (!input) throw new Error("Missing file input");
  fireEvent.change(input, { target: { files: [file] } });
  fireEvent.click(screen.getByRole("button", { name: "Upload" }));
};

describe("AssetInput uploads", () => {
  it("dismisses the uploader with the close icon instead of a footer Cancel button", async () => {
    render(
      <AssetInput
        label="Assets"
        uploadTrigger="button"
        dialogCloseIcon
        uploader={{
          upload: async (file) => file.name,
          publish: async (assetId) => ({ status: "published", assetId }),
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.queryByRole("button", { name: "Cancel" })).toBeNull();
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("uploads inside the caller's dialog without opening a second dialog", async () => {
    const onPublished = vi.fn();
    const file = new File(["report"], "report.pdf", {
      type: "application/pdf",
    });
    render(
      <dialog open aria-label="Import document">
        <AssetInput
          label="Assets"
          uploadMode="inline"
          uploader={{
            upload: async (file) => file.name,
            publish: async (assetId) => ({ status: "published", assetId }),
            onPublished,
          }}
        />
      </dialog>,
    );

    const dialog = within(
      screen.getByRole("dialog", { name: "Import document" }),
    );
    fireEvent.drop(dialog.getByRole("button", { name: "Choose file" }), {
      dataTransfer: { files: [file] },
    });
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(onPublished).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole("button", { name: "Upload" }));
    await waitFor(() =>
      expect(onPublished).toHaveBeenCalledWith(file.name, file),
    );
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });

  it("rejects unsupported files before starting a supported-types-only upload", async () => {
    const upload = vi.fn(async () => "staged");
    render(
      <AssetInput
        label="Assets"
        multiple
        uploader={{
          supportedTypesOnly: true,
          upload,
          publish: async (assetId) => ({ status: "published", assetId }),
        }}
      />,
    );

    fireEvent.drop(screen.getByRole("button", { name: "Choose files" }), {
      dataTransfer: {
        files: [
          new File(["fixture"], "app.exe", {
            type: "application/octet-stream",
          }),
        ],
      },
    });
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Choose a supported file type.",
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(upload).not.toHaveBeenCalled();
  });

  it("previews local images before upload and in the progress rows", async () => {
    const createObjectURL = vi.fn(() => "blob:local-image");
    const revokeObjectURL = vi.fn();
    vi.stubGlobal(
      "URL",
      class extends URL {
        static override createObjectURL = createObjectURL;
        static override revokeObjectURL = revokeObjectURL;
      },
    );
    const transfer = Promise.withResolvers<string>();
    const image = new File(["image"], "photo.png", { type: "image/png" });
    const document = new File(["report"], "report.pdf", {
      type: "application/pdf",
    });
    render(
      <AssetInput
        label="Assets"
        multiple
        uploader={{
          upload: () => transfer.promise,
          publish: async (assetId) => ({ status: "published", assetId }),
        }}
      />,
    );

    fireEvent.drop(screen.getByRole("button", { name: "Choose files" }), {
      dataTransfer: { files: [image, document] },
    });
    const popup = await screen.findByRole("dialog");
    expect(popup.querySelector("img")?.getAttribute("src")).toBe(
      "blob:local-image",
    );
    expect(createObjectURL.mock.calls).toEqual([[image]]);

    const dialog = within(popup);
    fireEvent.click(dialog.getByRole("button", { name: "Upload" }));
    expect(popup.querySelector("img")?.getAttribute("src")).toBe(
      "blob:local-image",
    );
    expect(createObjectURL.mock.calls).toEqual([[image], [image]]);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    await act(async () => transfer.resolve("asset-1"));
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(revokeObjectURL).toHaveBeenCalledTimes(2));
  });

  it("keeps staged files visible during exit and reopens with no files", async () => {
    render(
      <AssetInput
        label="Assets"
        multiple
        uploadTrigger="button"
        uploader={{
          upload: async (file) => file.name,
          publish: async (assetId) => ({ status: "published", assetId }),
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    const popup = await screen.findByRole("dialog", { name: "Upload files" });
    const dialog = within(popup);
    fireEvent.drop(dialog.getByRole("button", { name: "Choose files" }), {
      dataTransfer: { files: [new File(["report"], "report.pdf")] },
    });
    const exit = Promise.withResolvers<void>();
    Object.defineProperty(popup, "getAnimations", {
      value: () => [{ finished: exit.promise }],
    });

    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));
    expect(dialog.getByText("report.pdf")).toBeTruthy();
    await act(async () => exit.resolve());
    await waitFor(() => expect(popup.isConnected).toBe(false));

    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    const reopened = within(await screen.findByRole("dialog"));
    expect(reopened.queryByText("report.pdf")).toBeNull();
    expect(reopened.getByRole("button", { name: "Choose files" })).toBeTruthy();
  });

  it("reviews a batch in one dialog and leaves it open after uploading", async () => {
    const upload = vi.fn(async (file: File) => file.name);
    render(
      <AssetInput
        label="Assets"
        multiple
        uploader={{
          upload,
          publish: async (assetId) => ({ status: "published", assetId }),
        }}
      />,
    );

    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.drop(screen.getByRole("button", { name: "Choose files" }), {
      dataTransfer: {
        files: [new File(["a"], "a.txt"), new File(["b"], "b.txt")],
      },
    });
    const dialog = within(
      await screen.findByRole("dialog", { name: "Upload files" }),
    );
    expect(dialog.getByText("a.txt")).toBeTruthy();
    expect(dialog.getByText("b.txt")).toBeTruthy();
    expect(upload).not.toHaveBeenCalled();

    fireEvent.click(dialog.getByRole("button", { name: "Delete a.txt" }));
    fireEvent.click(dialog.getByRole("button", { name: "Delete b.txt" }));
    expect(dialog.queryByRole("button", { name: "Upload" })).toBeNull();
    fireEvent.drop(dialog.getByRole("button", { name: "Choose files" }), {
      dataTransfer: {
        files: [new File(["c"], "c.txt"), new File(["d"], "d.txt")],
      },
    });

    fireEvent.click(dialog.getByRole("button", { name: "Upload" }));
    expect(await dialog.findAllByText("Upload complete")).toHaveLength(2);
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("button", { name: "Choose files" })).toBeTruthy();
  });

  it("retries publication without transferring the file again", async () => {
    const file = new File(["report"], "report.pdf");
    const upload = vi.fn(async () => ({ token: "staged" }));
    const publish = vi
      .fn<() => Promise<AssetPublication>>()
      .mockRejectedValueOnce(new Error("Temporary failure"))
      .mockResolvedValueOnce({ status: "published", assetId: "asset-1" });
    const onPublished = vi.fn();
    render(
      <AssetInput label="Assets" uploader={{ upload, publish, onPublished }} />,
    );

    selectFile(file);
    await screen.findByRole("alert");
    expect(onPublished).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Retry upload/ }));

    await screen.findByText("Upload complete");
    expect(upload).toHaveBeenCalledTimes(1);
    expect(publish).toHaveBeenCalledTimes(2);
    expect(publish).toHaveBeenLastCalledWith(
      { token: "staged" },
      expect.any(AbortSignal),
      expect.any(Function),
      expect.any(Function),
    );
    expect(onPublished).toHaveBeenCalledWith("asset-1", file);
  });

  it("aborts when cancelled and ignores a late completion", async () => {
    const transfer = Promise.withResolvers<string>();
    const upload = vi.fn(
      (_file: File, _options: { signal: AbortSignal }) => transfer.promise,
    );
    const publish = vi.fn<() => Promise<AssetPublication>>();
    render(<AssetInput label="Assets" uploader={{ upload, publish }} />);
    selectFile(new File(["report"], "report.pdf"));

    const signal = upload.mock.calls[0]?.[1].signal;
    expect(signal?.aborted).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /Cancel upload/ }));
    expect(signal?.aborted).toBe(true);
    const dialog = within(screen.getByRole("dialog", { name: "Upload files" }));
    expect(dialog.getByRole("button", { name: "Choose file" })).toBeTruthy();
    await act(async () => transfer.resolve("staged"));
    expect(publish).not.toHaveBeenCalled();
  });
});
