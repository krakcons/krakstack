import type { StatsCardClassesOverrides, StatsCardGroupProps } from "./schema";

export const statsCardClasses = {
  value:
    "min-w-0 justify-center font-semibold text-2xl tabular-nums wrap-anywhere @[250px]/card:text-3xl",
  root: "group-hover/card-link:ring-foreground/20 @container/card h-full min-w-0 flex-1 gap-4 transition-all duration-200 motion-reduce:transition-none group-hover/card-link:-translate-y-0.5 group-hover/card-link:shadow-md",
  description: "min-w-0 text-muted-foreground text-xs wrap-anywhere",
} as const;

/** Legacy layout and trigger styles for tabs outside StatsCardGroup. */
export const statsCardTabsClasses = {
  list: "grid w-full min-w-0 auto-cols-[minmax(min(100%,7rem),1fr)] grid-flow-col overflow-x-auto rounded-xl border bg-card",
  tab: "group/metric-tab relative min-w-0 cursor-pointer overflow-hidden border-e text-start whitespace-normal first:rounded-s-xl last:rounded-e-xl last:border-e-0 hover:bg-muted/40 aria-selected:bg-muted/60 aria-selected:[&_svg]:text-primary aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:bottom-0 aria-selected:after:h-0.5 aria-selected:after:bg-primary focus-visible:inset-ring-2 focus-visible:inset-ring-ring focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-transparent forced-colors:focus-visible:outline-[Highlight]",
} as const;

export const resolveStatsCardGroupClasses = ({
  attached,
}: StatsCardGroupProps) =>
  [
    "flex w-full min-w-0 flex-wrap items-stretch gap-px overflow-hidden bg-border supports-[flex-wrap:balance]:[flex-wrap:balance]",
    attached ? "border-t" : "rounded-xl border",
    "[&>*]:h-auto [&>*]:min-w-0 [&>:not([role=tablist])]:flex-[1_1_min(100%,10rem)]",
    // Keep the host's tablist intact, but wrap its triggers like regular cards.
    "[&>[role=tablist]]:flex [&>[role=tablist]]:w-full [&>[role=tablist]]:flex-wrap [&>[role=tablist]]:items-stretch [&>[role=tablist]]:gap-px",
    "supports-[flex-wrap:balance]:[&>[role=tablist]]:[flex-wrap:balance] [&>[role=tablist]>[role=tab]]:flex-[1_1_min(100%,10rem)]",
    "[&>[role=tablist]>[role=tab]]:flex [&>[role=tablist]>[role=tab]]:min-w-0 [&>[role=tablist]>[role=tab]]:cursor-pointer [&>[role=tablist]>[role=tab]]:flex-col [&>[role=tablist]>[role=tab]]:bg-card [&>[role=tablist]>[role=tab]]:text-start",
    "[&>[role=tablist]>[role=tab]>*]:h-auto [&>[role=tablist]>[role=tab]>*]:flex-1",
    "[&>[role=tablist]>[role=tab]:hover]:bg-muted",
    "[&>[role=tablist]>[role=tab]:focus-visible]:z-10 [&>[role=tablist]>[role=tab]:focus-visible]:outline-2 [&>[role=tablist]>[role=tab]:focus-visible]:-outline-offset-2 [&>[role=tablist]>[role=tab]:focus-visible]:outline-ring forced-colors:[&>[role=tablist]>[role=tab]:focus-visible]:outline-[Highlight]",
  ].join(" ");

// The group marker also works through a host tab trigger and across HTML slots.
export const groupedStatsCardClasses = {
  root: "[[data-stats-card-group]_&]:gap-2 [[data-stats-card-group]_&]:rounded-none [[data-stats-card-group]_&]:py-3 [[data-stats-card-group]_&]:shadow-none [[data-stats-card-group]_&]:ring-0 [[data-stats-card-group]_&]:translate-y-0",
  section: "[[data-stats-card-group]_&]:px-4",
  compactValue: "[[data-stats-card-group]_&]:text-base",
} as const;

export const embeddedStatsCardClasses = {
  root: "flex h-full min-w-0 flex-col gap-2 px-4 py-3",
  header:
    "flex min-w-0 items-start justify-between gap-2 text-sm text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
  title: "min-w-0 wrap-anywhere",
  active:
    "relative bg-muted/60 [&_svg]:text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-primary forced-colors:after:bg-[Highlight]",
} as const;

export const resolveStatsCardClasses = (
  overrides?: StatsCardClassesOverrides,
  size: "default" | "sm" = "default",
  embedded = false,
) => ({
  ...statsCardClasses,
  value:
    size !== "sm"
      ? statsCardClasses.value
      : embedded
        ? "min-w-0 text-base font-semibold tabular-nums wrap-anywhere"
        : `${statsCardClasses.value} ${groupedStatsCardClasses.compactValue}`,
  ...overrides,
});
