import type { StatsCardClassesOverrides } from "./schema";

export const statsCardClasses = {
  value:
    "justify-center font-semibold text-2xl tabular-nums @[250px]/card:text-3xl",
  root: "group-hover/card-link:ring-foreground/20 @container/card h-full flex-1 gap-4 transition-all duration-200 motion-reduce:transition-none group-hover/card-link:-translate-y-0.5 group-hover/card-link:shadow-md",
  description: "text-muted-foreground text-xs",
} as const;

/** Layout and trigger styles for composing metric cards with a tabs primitive. */
export const statsCardTabsClasses = {
  list: "grid w-full auto-cols-fr grid-flow-col overflow-x-auto rounded-xl border bg-card",
  tab: "group/metric-tab relative min-w-28 cursor-pointer overflow-hidden border-e text-start first:rounded-s-xl last:rounded-e-xl last:border-e-0 hover:bg-muted/40 aria-selected:bg-muted/60 aria-selected:[&_svg]:text-primary aria-selected:after:absolute aria-selected:after:inset-x-0 aria-selected:after:bottom-0 aria-selected:after:h-0.5 aria-selected:after:bg-primary focus-visible:inset-ring-2 focus-visible:inset-ring-ring focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-transparent forced-colors:focus-visible:outline-[Highlight]",
} as const;

export const embeddedStatsCardClasses = {
  root: "flex h-full flex-col gap-2 px-4 py-3",
  header: "flex items-center justify-between gap-2 text-sm text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
} as const;

export const resolveStatsCardClasses = (
  overrides?: StatsCardClassesOverrides,
) => ({
  ...statsCardClasses,
  ...overrides,
});
