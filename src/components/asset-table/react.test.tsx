// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { AssetTable } from "./react";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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
  it("only offers configured actions and passes the row to the host", async () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
      function (this: HTMLElement) {
        return this.hasAttribute("data-table-virtual-viewport") ? 480 : 0;
      },
    );
    const onDownload = vi.fn();
    render(<AssetTable assets={[asset]} onDownload={onDownload} />);
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Download" }));
    expect(onDownload).toHaveBeenCalledWith(asset);
    expect(screen.queryByRole("checkbox", { name: "Select row" })).toBeNull();
  });
});
