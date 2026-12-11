import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { embeddedStatsCardClasses, resolveStatsCardClasses } from "./classes";
import { StatsCardPropsSchema } from "./schema";

export type { StatsCardProps } from "./schema";
export { statsCardTabsClasses } from "./classes";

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
    const statsCardClasses = resolveStatsCardClasses(h.props.classes);
    const {
      title,
      value,
      description,
      className,
      size = "default",
      valueClassName,
    } = h.props;
    if (h.props.variant === "embedded") {
      return h.span.class(embeddedStatsCardClasses.root, h.props.classes?.root, className).children(
        h.span.class(embeddedStatsCardClasses.header).children(title, h.slots.icon),
        h.span.class(statsCardClasses.value, valueClassName).children(String(value)),
        h.slots.content,
        description && h.span.class(statsCardClasses.description).children(description),
      );
    }
    return h.div
      .attrs({ "data-slot": "card", "data-size": size })
      .class(
        "bg-card text-card-foreground ring-foreground/10 flex flex-col rounded-xl py-4 ring-1",
        size === "sm" && "py-3",
        statsCardClasses.root,
        className,
      )
      .children(
        h.div
          .class(size === "sm" ? "px-3" : "px-4")
          .children(
            h.div
              .class(
                "text-muted-foreground flex items-center justify-between gap-2 text-sm [&_svg]:size-4",
              )
              .children(title, h.slots.icon),
            h.div
              .class(statsCardClasses.value, valueClassName)
              .children(String(value)),
          ),
        h.div
          .class("empty:hidden", size === "sm" ? "px-3" : "px-4")
          .children(h.slots.content),
        h.div
          .class(statsCardClasses.description, size === "sm" ? "px-3" : "px-4")
          .children(description),
      );
  },
});
