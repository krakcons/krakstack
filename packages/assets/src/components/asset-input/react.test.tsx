// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, vi } from "vitest";
import { AssetInput } from "./react";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("AssetInput", () => {
  it("shows a thumbnail for the selected image and leaves external URLs intact", () => {
    const url = "https://files.example.com/logo.png?signature=abc";
    const { container } = render(
      <AssetInput
        assets={[
          {
            id: "logo",
            name: "Logo.png",
            mimeType: "image/png",
            url,
            updatedAt: new Date(1),
          },
        ]}
        label="Image"
        value="logo"
        onChange={vi.fn()}
      />,
    );
    expect(container.querySelector("img")?.getAttribute("src")).toBe(url);
  });

  it("keeps existing selections when several uploads finish together", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(288);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(320);
    const Example = () => {
      const [value, setValue] = useState<string[]>([]);
      return (
        <AssetInput
          multiple
          assets={[
            { id: "guide", name: "Guide.pdf", mimeType: "application/pdf" },
          ]}
          label="Documents"
          value={value}
          onChange={setValue}
          uploader={{
            upload: async (file) => file.name,
            publish: async (assetId) => ({ status: "published", assetId }),
          }}
        />
      );
    };
    render(<Example />);
    fireEvent.click(screen.getByRole("combobox", { name: "Choose assets" }));
    fireEvent.click(await screen.findByRole("option", { name: /Guide\.pdf/ }));
    fireEvent.keyDown(screen.getByPlaceholderText("Search..."), {
      key: "Escape",
    });

    fireEvent.drop(screen.getByRole("button", { name: "Choose files" }), {
      dataTransfer: {
        files: [new File(["a"], "A.pdf"), new File(["b"], "B.pdf")],
      },
    });
    const dialog = within(
      await screen.findByRole("dialog", { name: "Upload asset" }),
    );
    fireEvent.click(dialog.getByRole("button", { name: "Upload" }));
    expect(await dialog.findAllByText("Upload complete")).toHaveLength(2);
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));

    for (const name of ["Guide.pdf", "A.pdf", "B.pdf"]) {
      expect(
        screen.getByRole("button", { name: `Remove asset: ${name}` }),
      ).toBeTruthy();
    }
    fireEvent.click(
      screen.getByRole("button", { name: "Remove asset: A.pdf" }),
    );
    expect(
      screen.queryByRole("button", { name: "Remove asset: A.pdf" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("combobox", { name: "Choose assets" }));
    await screen.findByRole("option", { name: /Guide\.pdf/ });
    expect(screen.queryByRole("option", { name: /A\.pdf/ })).toBeNull();
  });

  it("offers only matching assets and reports the chosen ID", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(288);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(320);
    const onChange = vi.fn();
    const Example = () => {
      const [value, setValue] = useState("");
      return (
        <AssetInput
          assets={[
            { id: "guide", name: "Guide.pdf", mimeType: "application/pdf" },
            { id: "caption", name: "Captions.vtt", mimeType: "text/vtt" },
          ]}
          kind="document"
          label="Document"
          value={value}
          onChange={(id) => {
            onChange(id);
            setValue(id);
          }}
        />
      );
    };
    render(<Example />);
    fireEvent.click(screen.getByRole("combobox", { name: "Choose asset" }));
    const option = await screen.findByRole("option", { name: /Guide\.pdf/ });
    expect(screen.queryByRole("option", { name: /Captions\.vtt/ })).toBeNull();
    fireEvent.click(option);
    expect(onChange).toHaveBeenCalledWith("guide");
    expect(screen.queryByRole("combobox", { name: "Choose asset" })).toBeNull();
    fireEvent.click(
      await screen.findByRole("button", { name: "Remove asset: Guide.pdf" }),
    );
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(screen.getByRole("combobox", { name: "Choose asset" })).toBeTruthy();
  });

  it("replaces the upload controls with an attachment only after publication", async () => {
    const onChange = vi.fn();
    const onPublished = vi.fn();
    const file = new File(["guide"], "New guide.pdf", {
      type: "application/pdf",
    });
    const publish = Promise.withResolvers<{
      status: "published";
      assetId: string;
    }>();
    const startProcessing = Promise.withResolvers<() => void>();
    const Example = () => {
      const [value, setValue] = useState("");
      return (
        <AssetInput
          assets={[
            { id: "guide", name: "Guide.pdf", mimeType: "application/pdf" },
          ]}
          label="Document"
          value={value}
          onChange={(id) => {
            onChange(id);
            setValue(id);
          }}
          uploader={{
            scanBeforeProcessing: true,
            upload: async () => "staged",
            publish: (_asset, _signal, onProcessing) => {
              startProcessing.resolve(onProcessing);
              return publish.promise;
            },
            onPublished,
          }}
        />
      );
    };
    const { container } = render(<Example />);

    const input = container.querySelector('input[type="file"]');
    if (!input) throw new Error("Missing file input");
    fireEvent.change(input, { target: { files: [file] } });
    await screen.findByRole("dialog", { name: "Upload asset" });
    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
    await screen.findByText("Verifying file", { exact: true });
    expect(onChange).not.toHaveBeenCalled();
    (await startProcessing.promise)();
    await screen.findByText("Processing");
    expect(onChange).not.toHaveBeenCalled();

    publish.resolve({ status: "published", assetId: "new-guide" });
    await screen.findByText("Upload complete");
    expect(screen.getByRole("dialog", { name: "Upload asset" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await screen.findByRole("button", { name: "Remove asset: New guide.pdf" });
    expect(screen.queryByRole("button", { name: "Choose file" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Choose asset" })).toBeNull();
    expect(onChange).toHaveBeenCalledExactlyOnceWith("new-guide");
    expect(onPublished).toHaveBeenCalledExactlyOnceWith("new-guide", file);
  });

  it("lets users dismiss a dropped file without uploading it", async () => {
    const upload = vi.fn(async () => "staged");
    render(
      <AssetInput
        assets={[]}
        label="Document"
        value=""
        onChange={vi.fn()}
        uploader={{
          upload,
          publish: async () => ({ status: "published", assetId: "new-guide" }),
        }}
      />,
    );
    fireEvent.drop(screen.getByRole("button", { name: "Choose file" }), {
      dataTransfer: { files: [new File(["guide"], "Dropped.pdf")] },
    });
    await screen.findByRole("dialog", { name: "Upload asset" });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Choose file" })).toBeTruthy();
    expect(upload).not.toHaveBeenCalled();
  });
});
