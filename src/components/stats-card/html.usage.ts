import {
  BookOpen,
  Box,
  Database,
  Layers,
} from "@krak-stack/registry/lucide-effect";
import {
  StatsCard,
  StatsCardGroup,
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
type GridMetric = Pick<typeof Metric.Type, "title" | "value"> & {
  readonly id: string;
  readonly description?: string;
};

export const MetricGrid = <Msg>(
  h: Html.H<Msg>,
  metrics: readonly GridMetric[],
) =>
  StatsCardGroup(h, {
    props: {},
    slots: {
      content: metrics.map(({ id, ...metric }) => {
        const Icon =
          id === "services"
            ? Database
            : id === "total"
              ? Box
              : id === "docs"
                ? BookOpen
                : Layers;
        return StatsCard(h, {
          key: id,
          props: metric,
          slots: { icon: Icon(h, { size: 16 }) },
        });
      }),
    },
  });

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
  view: (h, selected) =>
    Tabs(h, {
      props: {
        value: selected,
        tabs: h.props.metrics.map(({ id }) => ({ value: id })),
      },
      onEmit: { Selected: ({ value }) => Message.Selected({ value }) },
      view: (tabs) =>
        tabs.root(h.div.class("space-y-3")).children(
          StatsCardGroup(h, {
            props: {},
            slots: {
              content: tabs
                .list(h.div.attr("aria-label", h.props.label))
                .children(
                  h.props.metrics.map(({ id, title, value }) =>
                    tabs
                      .tab({
                        value: id,
                        element: h.button.attr("type", "button"),
                      })
                      .children(
                        StatsCard(h, {
                          key: id,
                          props: {
                            active: id === selected,
                            title,
                            value,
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
            },
          }),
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
