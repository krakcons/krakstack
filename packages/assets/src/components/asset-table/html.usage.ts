import { Schema } from "effect";
import { Html } from "effect/ui/html";
import {
  AssetTable,
  AssetTableEvents,
  type AssetTableItem,
} from "@krak-stack/assets/asset-table/html";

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
