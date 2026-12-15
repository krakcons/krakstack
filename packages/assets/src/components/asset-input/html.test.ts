import { expect, it } from "@effect/vitest";
import { Effect, Layer, Redacted } from "effect";
import { Component } from "effect/ui";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { AssetInput, assetUploadLayer } from "./html";
import {
  AssetLibraryActions,
  disabledAssetListLayer,
} from "../../services/assets/library";

const testLayer = Layer.mergeAll(
  TestHost.layer(),
  disabledAssetListLayer,
  Layer.succeed(AssetLibraryActions, {
    upload: () => Effect.die("Unexpected library upload"),
    publish: () => Effect.die("Unexpected library publication"),
    remove: () => Effect.die("Unexpected library deletion"),
    rename: () => Effect.die("Unexpected library rename"),
  }),
  assetUploadLayer({
    upload: () => Promise.reject(new Error("Unexpected upload")),
    publish: () => Promise.reject(new Error("Unexpected publication")),
  }),
);

const props = {
  label: "Documents",
  uploader: { accept: "application/pdf" },
  locale: "en",
};
const report = () =>
  new File(["test"], "report.pdf", { type: "application/pdf" });
const chooseFile = HtmlLocator.label("Choose file");
const uploadButton = HtmlLocator.role("button", { name: "Upload" });

it.effect("shows the thumbnail for the selected image", () =>
  Effect.gen(function* () {
    const url = "/api/assets/logo/file";
    const play = yield* HtmlPlay.make(AssetInput, {
      label: "Image",
      value: "logo",
      assets: [
        {
          id: "logo",
          name: "Logo.png",
          mimeType: "image/png",
          url,
          updatedAt: new Date(1000),
        },
      ],
    });
    yield* play.expect(Locator.attr("src", `${url}?v=1000`)).toExist();
  }).pipe(Effect.provide(testLayer)),
);

it.effect("opens the upload dialog without staging a file", () =>
  Effect.gen(function* () {
    let uploads = 0;
    const input = AssetInput.pipe(
      Component.provide(
        assetUploadLayer({
          upload: async () => String(++uploads),
          publish: async (assetId) => ({ status: "published", assetId }),
        }),
      ),
    );
    const play = yield* HtmlPlay.make(input, {
      ...props,
      uploadTrigger: "button",
    });
    const dialog = HtmlLocator.role("dialog", { name: "Upload files" });
    yield* play.expect(chooseFile).toBeAbsent();
    yield* play.click(uploadButton);
    yield* play.expect(dialog).toExist();
    yield* play.expect(chooseFile).toExist();
    yield* play.drop(chooseFile, { files: [report()] });
    yield* play.click(HtmlLocator.role("button", { name: "Cancel" }));
    yield* play.expect(dialog).toBeAbsent();
    yield* play.click(uploadButton);
    yield* play.expect(dialog).toExist();
    yield* play.expect(chooseFile).toExist();
    expect(uploads).toBe(0);
  }).pipe(Effect.provide(testLayer)),
);

it.effect("confirms and publishes a file inline without opening a dialog", () =>
  Effect.gen(function* () {
    const file = report();
    const input = AssetInput.pipe(
      Component.provide(
        assetUploadLayer({
          upload: async (file) => file.name,
          publish: async (assetId) => ({ status: "published", assetId }),
        }),
      ),
    );
    const play = yield* HtmlPlay.make(input, {
      ...props,
      uploadMode: "inline",
    });
    const dialog = HtmlLocator.role("dialog");
    yield* play.expect(uploadButton).toBeAbsent();
    yield* play.drop(chooseFile, { files: [file] });
    yield* play.expect(dialog).toBeAbsent();
    expect(play.root.emitted).toHaveLength(0);
    yield* play.click(uploadButton);
    expect(play.root.emitted).toContainEqual(
      expect.objectContaining({ _tag: "Published", assetId: file.name }),
    );
    yield* play.expect(dialog).toBeAbsent();
  }).pipe(Effect.provide(testLayer)),
);

it.effect(
  "rejects a supported file outside the project picker restriction",
  () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(AssetInput, {
        label: "Archives",
        accept: ".zip",
        uploader: { supportedTypesOnly: true },
        uploadMode: "inline",
      });
      yield* play.drop(chooseFile, { files: [report()] });
      yield* play.expect(uploadButton).toBeAbsent();
      yield* play.drop(chooseFile, {
        files: [new File(["test"], "export.zip")],
      });
      yield* play.expect(uploadButton).toExist();
    }).pipe(Effect.provide(testLayer)),
);

it.effect("rejects a dropped image in a document upload", () =>
  Effect.gen(function* () {
    let uploads = 0;
    const input = AssetInput.pipe(
      Component.provide(
        assetUploadLayer({
          upload: async () => String(++uploads),
          publish: async (assetId) => ({ status: "published", assetId }),
        }),
      ),
    );
    const play = yield* HtmlPlay.make(input, {
      label: "Documents",
      kind: "document",
      uploader: {},
    });
    yield* play.drop(chooseFile, {
      files: [new File(["test"], "image.png", { type: "image/png" })],
    });
    yield* play.expect(HtmlLocator.role("alert")).toExist();
    expect(uploads).toBe(0);
    expect(play.root.emitted).toHaveLength(0);
  }).pipe(Effect.provide(testLayer)),
);

it.effect(
  "publishes a ZIP with no browser MIME type through the connected transport",
  () =>
    Effect.gen(function* () {
      const requests: string[] = [];
      const input = AssetInput.pipe(
        Component.provide(
          Layer.succeed(AssetLibraryActions, {
            upload: (file, _, replaceId) =>
              Effect.sync(() => {
                requests.push(`${file.name}:${replaceId}`);
                return { assetId: "existing", attemptId: "replacement" };
              }),
            publish: ({ assetId, attemptId }) =>
              Effect.sync(() => {
                requests.push(`${assetId}:${attemptId}`);
                return { status: "published" as const, assetId };
              }),
            remove: () => Effect.die("Unexpected deletion"),
            rename: () => Effect.die("Unexpected rename"),
          }),
        ),
      );
      const play = yield* HtmlPlay.make(input, {
        label: "Replace report",
        access: { scopeKey: "actor:org", permissions: ["update"] },
        replaceId: "existing",
      });
      yield* play.drop(chooseFile, {
        files: [new File(["test"], "export.zip")],
      });
      yield* play.click(uploadButton);
      yield* play
        .expect(HtmlLocator.role("button", { name: "Close" }))
        .toExist();
      expect(requests).toEqual(["export.zip:existing", "existing:replacement"]);
      expect(
        play.root.emitted.find((event) => event._tag === "Published")?.assetId,
      ).toBe("existing");
    }).pipe(Effect.provide(testLayer)),
);

it.effect(
  "reviews dropped files, then publishes without closing the dialog",
  () =>
    Effect.gen(function* () {
      const file = new File(["test"], "report.pdf", {
        type: "application/pdf",
      });
      const input = AssetInput.pipe(
        Component.provide(
          assetUploadLayer({
            upload: async (file) => file.name,
            publish: async (assetId) => ({ status: "published", assetId }),
          }),
        ),
      );
      const play = yield* HtmlPlay.make(input, {
        label: "Documents",
        uploader: { accept: "application/pdf" },
        locale: "en",
      });
      yield* play.drop(HtmlLocator.label("Choose file"), { files: [file] });
      const dialog = HtmlLocator.role("dialog", { name: "Upload files" });
      yield* play.expect(dialog).toExist();
      expect(play.root.emitted).toHaveLength(0);
      yield* play.click(HtmlLocator.role("button", { name: "Upload" }));
      yield* play
        .expect(HtmlLocator.role("button", { name: "Close" }))
        .toExist();
      const result = play.root.emitted.find(
        (event) => event._tag === "Published",
      );
      expect(result?.assetId).toBe(file.name);
      expect(result && Redacted.value(result.file)).toBe(file);
      yield* play.expect(dialog).toExist();
    }).pipe(Effect.provide(testLayer)),
);

it.effect("retries the correct publication when two inputs share a file", () =>
  Effect.gen(function* () {
    let transfers = 0;
    const published: string[] = [];
    const input = AssetInput.pipe(
      Component.provide(
        assetUploadLayer({
          upload: async () => String(++transfers),
          publish: async (id) => {
            published.push(id);
            if (published.length <= 2) throw new Error("Retry publication");
            return { status: "published", assetId: id };
          },
        }),
      ),
    );
    const first = yield* HtmlPlay.make(input, props);
    const second = yield* HtmlPlay.make(input, props);
    const file = report();
    const retry = HtmlLocator.role("button", { name: /Retry/ });
    for (const play of [first, second]) {
      yield* play.drop(chooseFile, { files: [file] });
      yield* play.click(uploadButton);
      yield* play.expect(retry).toExist();
    }
    yield* first.click(retry);
    expect(published).toEqual(["1", "2", "1"]);
    expect(first.root.emitted).toContainEqual(
      expect.objectContaining({ _tag: "Published", assetId: "1" }),
    );
    expect(transfers).toBe(2);
  }).pipe(Effect.provide(testLayer)),
);

it.effect("can cancel an active upload after disabling the field", () =>
  Effect.gen(function* () {
    const gate = Promise.withResolvers<string>();
    let signal: AbortSignal | undefined;
    let publications = 0;
    const input = AssetInput.pipe(
      Component.provide(
        assetUploadLayer({
          upload: (_file, options) => {
            signal = options.signal;
            return gate.promise;
          },
          publish: async (id) => {
            publications += 1;
            return { status: "published", assetId: id };
          },
        }),
      ),
    );
    const play = yield* HtmlPlay.make(input, props);
    yield* play.drop(chooseFile, { files: [report()] });
    yield* play.click(uploadButton);
    play.root.setProps({ ...props, disabled: true });
    const dialog = HtmlLocator.role("dialog", { name: "Upload files" });
    yield* play.expect(dialog).toExist();
    yield* play.click(HtmlLocator.role("button", { name: /^Cancel$/ }));
    expect(signal?.aborted).toBe(true);
    gate.resolve("cancelled");
    yield* play.expect(dialog).toBeAbsent();
    expect(publications).toBe(0);
    expect(play.root.emitted).toHaveLength(0);
  }).pipe(Effect.provide(testLayer)),
);
