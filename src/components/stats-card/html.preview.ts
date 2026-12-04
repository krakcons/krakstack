import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Layers as LayersIcon } from "@/lib/lucide-effect";
import { StatsCard } from "./html";
import { statsCardPreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "StatsCardPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("max-w-sm").children(
      StatsCard(h, {
        props: statsCardPreviewProps(),
        slots: { icon: LayersIcon(h, { size: 16 }) },
      }),
    ),
});
