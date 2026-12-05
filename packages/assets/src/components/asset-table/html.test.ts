import { expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing";
import { TestHost } from "effect/ui/testing";
import { AssetTable, AssetTableEvents } from "./html";
import { assets } from "./index.preview";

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
      actions: ["download"],
    });
    yield* play.click(
      HtmlLocator.role("button", { name: "Actions: Logo.png" }),
    );
    yield* play.click(HtmlLocator.role("menuitem", { name: "Download" }));
    expect(play.root.emitted).toContainEqual(
      AssetTableEvents.ActionRequested({ action: "download", assetId: "2" }),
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
