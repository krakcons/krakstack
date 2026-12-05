import { expect, it } from "@effect/vitest";
import { Effect, Redacted } from "effect";
import { Component } from "effect/ui";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { AssetInput, assetUploadLayer } from "./html";

const props = {
  label: "Documents",
  uploader: { accept: "application/pdf" },
  locale: "en",
};
const report = () =>
  new File(["test"], "report.pdf", { type: "application/pdf" });
const chooseFile = HtmlLocator.label("Choose file");
const uploadButton = HtmlLocator.role("button", { name: "Upload" });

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
    }).pipe(Effect.provide(TestHost.layer())),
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
  }).pipe(Effect.provide(TestHost.layer())),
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
  }).pipe(Effect.provide(TestHost.layer())),
);
