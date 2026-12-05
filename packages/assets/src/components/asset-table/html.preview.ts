import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AssetTable, AssetTableEvents } from "./html";
import { assets, previewAction } from "./index.preview";

export const Preview = Html.component({
  name: "AssetTablePreview",
  model: Schema.String,
  message: AssetTableEvents,
  restore: false,
}).make({
  init: () => "",
  update: {
    ActionRequested: ($, { action, assetId }) =>
      action === "replace" || action === "delete"
        ? previewAction(getLocale(), action, assetId)
        : $.model,
    DeleteSelected: ($) => $.model,
  },
  view: (h, feedback) =>
    h.div.class("grid min-w-0 gap-2").children(
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.asset_table_preview_actions_hint()),
      AssetTable(h, {
        props: {
          assets,
          locale: getLocale(),
          timeZone: "UTC",
          actions: ["replace", "delete"],
        },
        onEmit: (event) => event,
      }),
      h.p
        .attr("role", "status")
        .class("text-muted-foreground text-sm empty:hidden")
        .children(feedback),
    ),
});
