import { Schema } from "effect";
import { Html } from "effect/ui/html";
import {
  embeddedStatsCardClasses,
  groupedStatsCardClasses,
  resolveStatsCardClasses,
  resolveStatsCardGroupClasses,
} from "../classes";
import { StatsCardGroupPropsSchema, StatsCardPropsSchema } from "../schema";

export type { StatsCardGroupProps, StatsCardProps } from "../schema";
export { statsCardTabsClasses } from "../classes";

export const StatsCardGroup = Html.component({
  name: "StatsCardGroup",
  props: StatsCardGroupPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  slots: ["content"],
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div
      .attr("data-stats-card-group", "")
      .class(resolveStatsCardGroupClasses(h.props))
      .children(h.slots.content),
});

export const StatsCard = Html.component({
  name: "StatsCard",
  props: StatsCardPropsSchema,
  model: Schema.Null,
  message: Schema.Never,
  slots: ["icon", "content"],
  restore: false,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const {
      title,
      value,
      description,
      className,
      size = "default",
      active,
      variant,
      valueClassName,
    } = h.props;
    const embedded = active !== undefined || variant === "embedded";
    const statsCardClasses = resolveStatsCardClasses(
      h.props.classes,
      size,
      embedded,
    );
    // Use phrasing content when the card is inside a tab button.
    if (embedded) {
      return h.span
        .class(
          embeddedStatsCardClasses.root,
          active && embeddedStatsCardClasses.active,
          h.props.classes?.root,
          className,
        )
        .children(
          h.span
            .class(embeddedStatsCardClasses.header)
            .children(
              h.span.class(embeddedStatsCardClasses.title).children(title),
              h.slots.icon,
            ),
          h.span
            .class(statsCardClasses.value, valueClassName)
            .children(String(value)),
          h.slots.content,
          description &&
            h.span.class(statsCardClasses.description).children(description),
        );
    }
    return h.div
      .attrs({ "data-slot": "card", "data-size": size })
      .class(
        "bg-card text-card-foreground ring-foreground/10 flex flex-col rounded-xl py-4 ring-1",
        size === "sm" && "py-3",
        statsCardClasses.root,
        groupedStatsCardClasses.root,
        className,
      )
      .children(
        h.div
          .class(
            size === "sm" ? "px-3" : "px-4",
            groupedStatsCardClasses.section,
          )
          .children(
            h.div
              .class(embeddedStatsCardClasses.header)
              .children(
                h.span.class(embeddedStatsCardClasses.title).children(title),
                h.slots.icon,
              ),
            h.div
              .class(statsCardClasses.value, valueClassName)
              .children(String(value)),
          ),
        h.div
          .class(
            "empty:hidden",
            size === "sm" ? "px-3" : "px-4",
            groupedStatsCardClasses.section,
          )
          .children(h.slots.content),
        description &&
          h.div
            .class(
              statsCardClasses.description,
              size === "sm" ? "px-3" : "px-4",
              groupedStatsCardClasses.section,
            )
            .children(description),
      );
  },
});
