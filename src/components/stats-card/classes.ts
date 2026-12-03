import type { StatsCardClassesOverrides } from "./schema";

export const statsCardClasses = {
  value:
    "justify-center font-semibold text-2xl tabular-nums @[250px]/card:text-3xl",
  root: "group-hover/card-link:ring-foreground/20 @container/card h-full flex-1 gap-4 transition-all duration-200 motion-reduce:transition-none group-hover/card-link:-translate-y-0.5 group-hover/card-link:shadow-md",
  description: "text-muted-foreground text-xs",
} as const;

export const resolveStatsCardClasses = (
  overrides?: StatsCardClassesOverrides,
) => ({
  ...statsCardClasses,
  ...overrides,
});
