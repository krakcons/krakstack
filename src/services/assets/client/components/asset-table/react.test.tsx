// @vitest-environment jsdom

import { describe, expect, it } from "@effect/vitest";
import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { Effect, Layer } from "effect";
import { HttpClient, HttpClientResponse } from "effect/http";
import { renderToString } from "react-dom/server";
import { AssetsClient } from "../../index";
import { makeAssetLibraryRuntime } from "../../commands";
import { AssetLibraryActions } from "../../library";
import { AssetTable, useAssetLibrary } from "./react";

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

  it("updates the thumbnail URL when the asset is replaced without changing its ID", async () => {
    const url = `/api/assets/${asset.id}/file`;
    const image = { ...asset, name: "Logo.png", mimeType: "image/png", url };
    const { container, rerender } = render(<AssetTable assets={[image]} />);
    const thumbnail = () => container.querySelector("img")?.getAttribute("src");
    await waitFor(() =>
      expect(thumbnail()).toBe(`${url}?v=${+image.updatedAt}`),
    );

    const updatedAt = new Date(+image.updatedAt + 1000);
    rerender(<AssetTable assets={[{ ...image, updatedAt }]} />);
    await waitFor(() => expect(thumbnail()).toBe(`${url}?v=${+updatedAt}`));
  });

  it("loads scoped rows and refreshes after renaming, publishing, and deleting", async () => {
    const id = "6f0dac0c-af27-4830-ba7a-24110ef16a0a";
    const reads = vi.fn();
    const deleteRow = vi.fn();
    const renameRow = vi.fn();
    let name = "First organization.pdf";
    let names = [name];
    const publishedId = "8b926c4e-5137-4ad4-8406-bf855fed5eea";
    let finishDelete = () => {};
    const pendingDelete = new Promise<void>((resolve) => {
      finishDelete = resolve;
    });
    const withLocalBuffer = (response: Response) => {
      // jsdom and the native Fetch implementation use different realms.
      response.arrayBuffer = async () =>
        Uint8Array.from(new TextEncoder().encode(await response.text())).buffer;
      return response;
    };
    const json = (value: object) => withLocalBuffer(Response.json(value));
    const runtime = makeAssetLibraryRuntime(
      AssetsClient.layer({ baseUrl: "https://app.example.test" }).pipe(
        Layer.provide(
          Layer.succeed(
            HttpClient.HttpClient,
            HttpClient.make((request) =>
              Effect.gen(function* () {
                if (request.method === "PATCH") {
                  renameRow(request.url);
                  names[0] = "Renamed.pdf";
                  return HttpClientResponse.fromWeb(
                    request,
                    withLocalBuffer(new Response(null, { status: 204 })),
                  );
                }
                if (request.method === "DELETE") {
                  deleteRow(request.url);
                  yield* Effect.promise(() => pendingDelete);
                  names = names.slice(1);
                  return HttpClientResponse.fromWeb(
                    request,
                    json({ deletedIds: [id], failures: [] }),
                  );
                }
                if (request.method === "POST") {
                  names.push("Published.pdf");
                  return HttpClientResponse.fromWeb(
                    request,
                    new Response(
                      `data: ${JSON.stringify({ assetId: publishedId, uploadStatus: "published" })}\n\n`,
                      { headers: { "content-type": "text/event-stream" } },
                    ),
                  );
                }
                reads();
                return HttpClientResponse.fromWeb(
                  request,
                  json({
                    items: names.map((name) => {
                      const rowId = name === "Published.pdf" ? publishedId : id;
                      return {
                        ...asset,
                        id: rowId,
                        name,
                        url: `/api/assets/${rowId}/file`,
                      };
                    }),
                    stats: {
                      assetCount: names.length,
                      storageUsedBytes: names.length * 2048,
                    },
                  }),
                );
              }),
            ),
          ),
        ),
      ),
    );
    try {
      const initialMarkup = renderToString(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: ["list", "read"] }}
        />,
      );
      expect(initialMarkup).toContain('aria-busy="true"');
      expect(initialMarkup).not.toContain(name);
      expect(reads).not.toHaveBeenCalled();

      const { rerender } = render(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: [] }}
        />,
      );
      expect(reads).not.toHaveBeenCalled();
      rerender(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: ["list", "read"] }}
        />,
      );
      await vi.waitFor(() => expect(reads).toHaveBeenCalledOnce());
      await vi.waitFor(() => expect(document.body.textContent).toContain(name));
      expect(await screen.findByText(name)).toBeTruthy();
      rerender(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: ["list"] }}
        />,
      );
      expect(screen.queryByRole("button", { name: "Actions" })).toBeNull();
      expect(await screen.findByText(name)).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Actions" })).toBeNull();
      name = "Second organization.pdf";
      names = [name];
      rerender(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "b", permissions: ["list", "update", "delete"] }}
        />,
      );
      expect(screen.queryByText("First organization.pdf")).toBeNull();
      expect(await screen.findByText(name)).toBeTruthy();
      const actions = (filename: string) =>
        within(
          screen.getByRole("row", { name: new RegExp(filename) }),
        ).getByRole("button", { name: "Actions" });
      fireEvent.click(actions(name));
      fireEvent.click(await screen.findByRole("menuitem", { name: "Edit" }));
      const edit = within(await screen.findByRole("dialog", { name: "Edit" }));
      const field = edit.getByRole("textbox", { name: "Name" });
      expect(field).toHaveProperty("value", name);
      fireEvent.change(field, { target: { value: " " } });
      fireEvent.click(edit.getByRole("button", { name: "Save" }));
      expect(await edit.findByRole("alert")).toBeTruthy();
      expect(renameRow).not.toHaveBeenCalled();
      fireEvent.change(field, { target: { value: "Renamed.pdf" } });
      await waitFor(() => expect(edit.queryByRole("alert")).toBeNull());
      fireEvent.click(edit.getByRole("button", { name: "Save" }));
      name = "Renamed.pdf";
      await vi.waitFor(() =>
        expect(renameRow).toHaveBeenCalledWith(
          `https://app.example.test/api/assets/${id}`,
        ),
      );
      expect(await screen.findByText(name)).toBeTruthy();
      await runtime.runPromise(
        AssetLibraryActions.use((actions) =>
          actions.publish({ assetId: publishedId }),
        ),
      );
      expect(await screen.findByText("Published.pdf")).toBeTruthy();
      const originalRow = screen.getByRole("row", {
        name: /Renamed\.pdf/,
      });
      fireEvent.click(
        within(originalRow).getByRole("button", { name: "Actions" }),
      );
      fireEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
      await vi.waitFor(() => expect(deleteRow).toHaveBeenCalledOnce());
      const selectAll = () =>
        screen.getByRole("checkbox", { name: "Select all rows on this page" });
      expect(selectAll()).toBeTruthy();
      expect(
        within(originalRow).getByRole("checkbox", { name: "Select row" }),
      ).toBeTruthy();
      const access: NonNullable<Parameters<typeof useAssetLibrary>[1]> = {
        scopeKey: "b",
        permissions: ["list", "read", "delete"],
      };
      rerender(<AssetTable runtime={runtime} access={access} />);
      expect(screen.queryByText(name)).toBeNull();
      expect(await screen.findByText(name)).toBeTruthy();
      finishDelete();
      await vi.waitFor(() => expect(screen.queryByText(name)).toBeNull());
      expect(deleteRow).toHaveBeenCalledOnce();
      expect(screen.getByText("Published.pdf")).toBeTruthy();
      expect(selectAll().hasAttribute("disabled")).toBe(false);
      expect(reads).toHaveBeenCalledTimes(7);

      const hook = renderHook(
        (access: Parameters<typeof useAssetLibrary>[1]) =>
          useAssetLibrary(runtime, access),
        { initialProps: access },
      );
      await waitFor(() => expect(hook.result.current.status).toBe("ready"));
      const snapshot = hook.result.current;
      hook.rerender(access);
      expect(hook.result.current).toBe(snapshot);
      expect(snapshot.data?.items[0]?.url).toBe(
        `/api/assets/${publishedId}/file`,
      );
      hook.rerender({ scopeKey: access.scopeKey, permissions: ["list"] });
      expect(hook.result.current.data).toBeNull();
      await waitFor(() => expect(hook.result.current.status).toBe("ready"));
      expect(hook.result.current.data?.items[0]).not.toHaveProperty("url");
      const readCount = reads.mock.calls.length;
      hook.rerender(undefined);
      expect(hook.result.current).toEqual({ status: "idle", data: null });
      expect(reads).toHaveBeenCalledTimes(readCount);
    } finally {
      finishDelete();
      cleanup();
      await runtime.dispose();
    }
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

  it("stages a batch dropped on the table only with create permission", async () => {
    const request = vi.fn(() =>
      Effect.die("Unexpected upload before confirmation"),
    );
    const runtime = makeAssetLibraryRuntime(
      AssetsClient.layer({ baseUrl: "https://app.example.test" }).pipe(
        Layer.provide(
          Layer.succeed(HttpClient.HttpClient, HttpClient.make(request)),
        ),
      ),
    );
    try {
      const { rerender } = render(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: [] }}
        />,
      );
      const dataTransfer = {
        types: ["Files"],
        files: [
          new File(["one"], "One.pdf", { type: "application/pdf" }),
          new File(["two"], "Two.pdf", { type: "application/pdf" }),
        ],
      };
      const drop = () =>
        fireEvent.drop(screen.getByText("No assets found."), { dataTransfer });
      expect(drop()).toBe(true);
      expect(screen.queryByRole("dialog")).toBeNull();

      rerender(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: ["create"] }}
        />,
      );
      expect(screen.getByRole("button", { name: "Upload" })).toBeTruthy();
      expect(drop()).toBe(false);
      const dialog = within(
        await screen.findByRole("dialog", { name: "Upload files" }),
      );
      expect(dialog.getByText("One.pdf")).toBeTruthy();
      expect(dialog.getByText("Two.pdf")).toBeTruthy();
      expect(dialog.getByRole("button", { name: "Upload" })).toBeTruthy();
      expect(request).not.toHaveBeenCalled();
    } finally {
      cleanup();
      await runtime.dispose();
    }
  });

  it("opens an empty replacement dialog directly from the row action", async () => {
    const id = "6f0dac0c-af27-4830-ba7a-24110ef16a0a";
    const runtime = makeAssetLibraryRuntime(
      AssetsClient.layer({ baseUrl: "https://app.example.test" }).pipe(
        Layer.provide(
          Layer.succeed(
            HttpClient.HttpClient,
            HttpClient.make((request) =>
              Effect.sync(() => {
                const response = Response.json({
                  items: [{ ...asset, id }],
                  stats: { assetCount: 1, storageUsedBytes: 2048 },
                });
                response.arrayBuffer = async () =>
                  Uint8Array.from(
                    new TextEncoder().encode(await response.text()),
                  ).buffer;
                return HttpClientResponse.fromWeb(request, response);
              }),
            ),
          ),
        ),
      ),
    );
    try {
      render(
        <AssetTable
          runtime={runtime}
          access={{ scopeKey: "a", permissions: ["list", "update"] }}
        />,
      );
      const openReplacement = async () => {
        fireEvent.click(await screen.findByRole("button", { name: "Actions" }));
        fireEvent.click(
          await screen.findByRole("menuitem", { name: "Replace" }),
        );
        return await screen.findByRole("dialog", {
          name: "Replace: Guide.pdf",
        });
      };
      const dialog = await openReplacement();
      const fileInput =
        dialog.querySelector<HTMLInputElement>('input[type="file"]');
      if (!fileInput) throw new Error("Expected a replacement file input");
      expect(fileInput.files?.length).toBe(0);
      expect(fileInput.multiple).toBe(false);
      fireEvent.change(fileInput, {
        target: {
          files: [
            new File(["replacement"], "new.pdf", { type: "application/pdf" }),
          ],
        },
      });
      expect(
        await within(dialog).findByRole("button", { name: "Upload" }),
      ).toBeTruthy();
      fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      expect(
        (await openReplacement()).querySelector<HTMLInputElement>(
          'input[type="file"]',
        )?.files?.length,
      ).toBe(0);
    } finally {
      cleanup();
      await runtime.dispose();
    }
  });

  it("downloads a file directly without opening a preview", async () => {
    const url = `/api/assets/${asset.id}/file`;
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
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
    const download = await screen.findByRole("menuitem", { name: "Download" });
    expect(screen.queryByRole("menuitem", { name: "Preview" })).toBeNull();
    fireEvent.click(download);
    await vi.waitFor(() => expect(click).toHaveBeenCalledOnce());
    const link = click.mock.contexts[0];
    if (!(link instanceof HTMLAnchorElement))
      throw new Error("Expected a download link");
    expect(link.getAttribute("href")).toBe(`${url}?download=1`);
    expect(link.download).toBe(asset.name);
    expect(link.target).toBe("");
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
        dialogCloseIcon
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
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
