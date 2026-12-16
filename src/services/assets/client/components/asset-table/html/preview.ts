import { Schema } from "effect";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AssetTable } from "./.";
import { previewExamples } from "../index.preview";

const examples = previewExamples.map(({ key, access, layer }) => ({
  key,
  access,
  Table: AssetTable.pipe(Component.provide(layer, { local: true })),
}));

export const Preview = Html.component({
  name: "AssetTablePreview",
  model: Schema.Null,
  message: Schema.Never,
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("grid min-w-0 gap-6").children(
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.asset_table_preview_actions_hint()),
      examples.map(({ key, access, Table }) => {
        const title =
          key === "empty"
            ? m.asset_table_preview_empty()
            : m.asset_table_preview_populated();
        return h.section
          .key(key)
          .attr("aria-label", title)
          .class("grid min-w-0 gap-2")
          .children(
            h.h3.class("text-sm font-medium").children(title),
            Table(h, {
              key,
              props: { access, locale: getLocale(), timeZone: "UTC" },
            }),
          );
      }),
    ),
});
