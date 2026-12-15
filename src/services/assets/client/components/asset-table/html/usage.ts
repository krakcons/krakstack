import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { assetLibraryLayer } from "@krak-stack/registry/assets/commands";
import type { AssetLibraryAccess } from "@krak-stack/registry/assets/queries";
import {
  AssetTable,
  AssetTableEvents,
  type AssetTableItem,
} from "@krak-stack/registry/assets/asset-table/html";

// The app provides its authenticated AssetsClient to this component.
export const makeConnectedLibrary = (access: AssetLibraryAccess) =>
  Html.component({
    name: "ConnectedLibrary",
    model: Schema.Null,
    message: Schema.Never,
  })
    .make({
      init: () => null,
      update: () => null,
      view: (h) => AssetTable(h, { props: { access } }),
    })
    .pipe(Component.provide(assetLibraryLayer));

export const makeLibraryTable = (assets: readonly AssetTableItem[]) =>
  Html.component({
    name: "LibraryTable",
    model: Schema.Null,
    message: AssetTableEvents,
    events: AssetTableEvents,
  }).make({
    init: () => null,
    update: ($, event) => $.emit(event),
    view: (h) =>
      AssetTable(h, {
        props: {
          assets,
          actions: ["replace", "delete"],
          bulkDelete: true,
        },
        onEmit: (event) => event,
      }),
  });

export const Example = makeLibraryTable([
  {
    id: "logo",
    name: "Logo.png",
    mimeType: "image/png",
    byteSize: 8400,
    createdAt: new Date("2026-12-05"),
    updatedAt: new Date("2026-12-05"),
    url: "/logo192.png",
  },
]);
