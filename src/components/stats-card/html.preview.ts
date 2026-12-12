import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { MetricCard, MetricGrid, MetricTabs } from "./html.usage";
import { statsCardPreviewProps } from "./index.preview";

export const Preview = Html.component({
  name: "StatsCardPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const {
      cardHeading,
      tabsHeading,
      gridHeading,
      card,
      label,
      metrics,
      gridMetrics,
    } = statsCardPreviewProps();
    return h.div
      .class("w-full min-w-0 max-w-3xl space-y-6")
      .children(
        h.section
          .class("max-w-sm space-y-3")
          .children(
            h.h3.class("text-sm font-medium").children(cardHeading),
            h.div.class("group/card-link").children(MetricCard(h, card)),
          ),
        h.section
          .class("min-w-0 max-w-lg space-y-3")
          .children(
            h.h3.class("text-sm font-medium").children(tabsHeading),
            MetricTabs(h, { props: { label, metrics } }),
          ),
        h.section
          .class("space-y-3")
          .children(
            h.h3.class("text-sm font-medium").children(gridHeading),
            MetricGrid(h, gridMetrics),
          ),
      );
  },
});
