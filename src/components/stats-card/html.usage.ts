import { Database, Layers } from "@krak-stack/registry/lucide-effect";
import {
  StatsCard,
  statsCardTabsClasses,
} from "@krak-stack/registry/stats-card/html";
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Tabs } from "effect/ui/kit";

const Message = UiSchema.TaggedEnum({ Selected: { value: Schema.String } });
const Metric = Schema.Struct({
  title: Schema.String,
  value: Schema.Finite,
  description: Schema.String,
}).annotate({ identifier: "StatsCardExampleMetric" });

export const MetricCard = <Msg>(h: Html.H<Msg>, metric: typeof Metric.Type) =>
  StatsCard(h, {
    props: metric,
    slots: { icon: Layers(h, { size: 16 }) },
  });

export const MetricTabs = Html.component({
  name: "MetricTabs",
  props: Schema.Struct({
    label: Schema.String,
    metrics: Schema.Array(
      Schema.Struct({ id: Schema.String, ...Metric.fields }),
    ),
  }),
  model: Schema.NullOr(Schema.String),
  message: Message,
}).make({
  init: ({ props }) => props.metrics[0]?.id ?? null,
  update: ($, { value }) => $.set(value),
  view: (h, value) =>
    Tabs(h, {
      props: { value, tabs: h.props.metrics.map(({ id }) => ({ value: id })) },
      onEmit: { Selected: ({ value }) => Message.Selected({ value }) },
      view: (tabs) =>
        tabs.root(h.div.class("space-y-3")).children(
          tabs
            .list(
              h.div
                .attr("aria-label", h.props.label)
                .class(statsCardTabsClasses.list),
            )
            .children(
              h.props.metrics.map(({ id, title, value }) =>
                tabs
                  .tab({
                    value: id,
                    element: h.button
                      .attr("type", "button")
                      .class(statsCardTabsClasses.tab),
                  })
                  .children(
                    StatsCard(h, {
                      key: id,
                      props: {
                        variant: "embedded",
                        title,
                        value,
                        description: "",
                      },
                      slots: {
                        icon:
                          id === "services"
                            ? Database(h, { size: 16 })
                            : Layers(h, { size: 16 }),
                      },
                    }),
                  ),
              ),
            ),
          h.props.metrics.map(({ id, description }) =>
            tabs
              .panel({
                value: id,
                element: h.div.class(
                  "text-sm text-muted-foreground data-[ending-style]:hidden",
                ),
              })
              ?.children(description),
          ),
        ),
    }),
});
