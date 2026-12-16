import type { ChartTheme } from "@tanstack/charts";

/** A TanStack SVG theme that inherits the app's shadcn CSS variables. */
export const shadcnChartTheme = {
  foreground: "var(--foreground, currentColor)",
  // TanStack uses `muted` for axis tick text, not the muted surface.
  muted: "var(--muted-foreground, currentColor)",
  grid: "var(--border, currentColor)",
  background: "transparent",
  palette: [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ],
} satisfies ChartTheme;
