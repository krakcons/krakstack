import { expect, it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { Query } from "effect/ui";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { Locator, TestHost } from "effect/ui/testing";
import { AssetTable, AssetTableEvents } from "./html";
import { assets } from "./index.preview";
import {
  AssetLibraryActions,
  AssetList,
  disabledAssetListLayer,
} from "../../library";

it.effect("renders filenames and localized file sizes in Effect HTML", () =>
  Effect.gen(function* () {
    // DataTable currently exports an inferred `any` requirement through its HTML view.
    // oxlint-disable-next-line effecttsgo/any-unknown-in-error-context
    const play = yield* HtmlPlay.make(AssetTable, { assets, locale: "fr" });
    yield* play
      .expect(HtmlLocator.role("cell", { name: "Guide.pdf" }))
      .toExist();
    yield* play.expect(HtmlLocator.role("cell", { name: "FAQ.txt" })).toExist();
    yield* play.expect(HtmlLocator.role("cell", { name: "8,2 ko" })).toExist();
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("routes row actions to the host with the asset ID", () =>
  Effect.gen(function* () {
    // DataTable currently exports an inferred `any` requirement through its HTML view.
    // oxlint-disable-next-line effecttsgo/any-unknown-in-error-context
    const play = yield* HtmlPlay.make(AssetTable, {
      assets: assets.slice(1, 2),
      locale: "en",
      actions: ["edit"],
    });
    yield* play.click(
      HtmlLocator.role("button", { name: "Actions: Logo.png" }),
    );
    yield* play.click(HtmlLocator.role("menuitem", { name: "Edit" }));
    expect(play.root.emitted).toContainEqual(
      AssetTableEvents.ActionRequested({ action: "edit", assetId: "2" }),
    );
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("offers built-in actions only on rows with valid URLs", () =>
  Effect.gen(function* () {
    // DataTable currently exports an inferred `any` requirement through its HTML view.
    // oxlint-disable-next-line effecttsgo/any-unknown-in-error-context
    const play = yield* HtmlPlay.make(AssetTable, { assets, locale: "en" });
    yield* play
      .expect(HtmlLocator.role("button", { name: "Actions: Guide.pdf" }))
      .toBeAbsent();
    yield* play.click(
      HtmlLocator.role("button", { name: "Actions: Logo.png" }),
    );
    yield* play
      .expect(HtmlLocator.role("menuitem", { name: "Copy link" }))
      .toExist();
    yield* play
      .expect(HtmlLocator.role("menuitem", { name: "Preview" }))
      .toBeAbsent();
  }).pipe(Effect.provide(TestHost.layer())),
);

it.effect("stages files dropped on the table for review", () =>
  Effect.gen(function* () {
    // oxlint-disable-next-line effecttsgo/any-unknown-in-error-context
    const play = yield* HtmlPlay.make(AssetTable, {
      access: { scopeKey: "test", permissions: ["create"] },
    });
    yield* play.drop(Locator.text("No assets found."), {
      files: [
        new File(["one"], "One.pdf", { type: "application/pdf" }),
        new File(["two"], "Two.pdf", { type: "application/pdf" }),
      ],
    });
    yield* play
      .expect(HtmlLocator.role("dialog", { name: "Upload files" }))
      .toExist();
    yield* play.expect(Locator.text("One.pdf")).toExist();
    yield* play.expect(Locator.text("Two.pdf")).toExist();
  }).pipe(
    Effect.provide(
      Layer.mergeAll(
        TestHost.layer(),
        Query.layer(),
        disabledAssetListLayer,
        Layer.mock(AssetLibraryActions, {}),
      ),
    ),
  ),
);

it.effect(
  "keeps the rename draft after a failed save and refreshes on retry",
  () => {
    const asset = { ...assets[1]!, id: "6f0dac0c-af27-4830-ba7a-24110ef16a0a" };
    let name = asset.name;
    const attempts: string[] = [];
    return Effect.gen(function* () {
      // oxlint-disable-next-line effecttsgo/any-unknown-in-error-context
      const play = yield* HtmlPlay.make(AssetTable, {
        access: { scopeKey: "test", permissions: ["list", "update", "create"] },
      });
      const field = HtmlLocator.role("textbox", { name: "Name" });
      const dialog = HtmlLocator.role("dialog", { name: "Edit" });
      const openEdit = Effect.gen(function* () {
        yield* play.click(
          HtmlLocator.role("button", { name: `Actions: ${name}` }),
        );
        yield* play.click(HtmlLocator.role("menuitem", { name: "Edit" }));
      });

      yield* openEdit;
      yield* play.submit(field);
      yield* play.expect(dialog).toBeAbsent();
      expect(attempts).toEqual([]);

      yield* openEdit;
      yield* play.type(field, "  Updated.png  ");
      yield* play.submit(field);
      yield* play.expect(HtmlLocator.role("alert")).toExist();
      yield* play.expect(field).toHaveValue("  Updated.png  ");
      yield* play.submit(field);
      yield* play.expect(dialog).toBeAbsent();
      yield* play
        .expect(HtmlLocator.role("cell", { name: "Updated.png" }))
        .toExist();
      expect(attempts).toEqual(["Updated.png", "Updated.png"]);
    }).pipe(
      Effect.provide(
        Layer.mergeAll(
          TestHost.layer(),
          Query.layer(),
          AssetList.toLayer(() =>
            Effect.sync(() => ({
              items: [{ ...asset, name }],
              stats: { assetCount: 1, storageUsedBytes: asset.byteSize },
            })),
          ),
          Layer.mock(AssetLibraryActions, {
            rename: (id, nextName) =>
              Effect.suspend(() => {
                expect(id).toBe(asset.id);
                attempts.push(nextName);
                if (attempts.length === 1) return Effect.fail("unavailable");
                name = nextName;
                return AssetList.invalidate();
              }),
          }),
        ),
      ),
    );
  },
);
