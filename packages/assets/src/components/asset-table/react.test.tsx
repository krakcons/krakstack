// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { AssetTable } from "./react";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const asset = {
  id: "guide",
  name: "Guide.pdf",
  mimeType: "application/pdf",
  byteSize: 2048,
  createdAt: new Date("2026-12-05T12:00:00Z"),
  updatedAt: new Date("2026-12-05T12:00:00Z"),
};

describe("AssetTable", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
      function (this: HTMLElement) {
        return this.hasAttribute("data-table-virtual-viewport") ? 480 : 0;
      },
    );
  });

  it("lets a host callback override a built-in download", async () => {
    const onDownload = vi.fn();
    const row = { ...asset, url: "/files/guide.pdf" };
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click");
    render(<AssetTable assets={[row]} onDownload={onDownload} />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Download" }));
    expect(onDownload).toHaveBeenCalledWith(row);
    expect(click).not.toHaveBeenCalled();
    expect(screen.queryByRole("checkbox", { name: "Select row" })).toBeNull();
  });

  it("downloads a file directly without opening a preview", async () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    render(
      <AssetTable
        assets={[
          {
            ...asset,
            url: "/files/guide.pdf",
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    const download = await screen.findByRole("menuitem", { name: "Download" });
    expect(screen.queryByRole("menuitem", { name: "Preview" })).toBeNull();
    fireEvent.click(download);
    await vi.waitFor(() => expect(click).toHaveBeenCalledOnce());
    const link = click.mock.contexts[0];
    if (!(link instanceof HTMLAnchorElement))
      throw new Error("Expected a download link");
    expect(link.getAttribute("href")).toBe("/files/guide.pdf");
    expect(link.download).toBe(asset.name);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("copies the absolute file URL and exposes it for manual copy on failure", async () => {
    const url = "/files/guide.pdf";
    const absoluteUrl = new URL(url, location.origin).href;
    const writeText = vi.fn().mockRejectedValue(new Error("Clipboard denied"));
    vi.stubGlobal(
      "navigator",
      Object.create(navigator, { clipboard: { value: { writeText } } }),
    );
    render(
      <AssetTable
        assets={[
          {
            ...asset,
            url,
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Copy link" }));
    expect(await screen.findByDisplayValue(absoluteUrl)).toBeTruthy();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(absoluteUrl);
  });
});
