Define the data, marks, and scales once with TanStack Charts. In React, render the definition with `Chart` from `@tanstack/charts/react`; KrakStack does not wrap it. In Effect UI HTML, call `Chart(h, { definition, ariaLabel, height })` in a view.

## Define the chart

Save this shared grouped-bar definition as `spending-by-day.ts`, one directory above the platform example. The preview follows TanStack’s [shadcn Bar Chart – Multiple](https://tanstack.com/charts/catalog/charts/128-shadcn-bar-multiple) and adds a grouped tooltip.

```ts
import { barY, defineChart, group, type ChartTheme } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";

const rows = [
  { day: "Sep 1", category: "Food", amount: 42 },
  { day: "Sep 1", category: "Transport", amount: 18 },
  { day: "Sep 2", category: "Food", amount: 24 },
  { day: "Sep 2", category: "Transport", amount: 38 },
];

export const makeSpendingByDay = (theme: ChartTheme) =>
  defineChart({
    marks: [
      barY(rows, {
        x: "day",
        y: "amount",
        z: "category",
        color: "category",
        layout: group(),
        radius: 4,
      }),
    ],
    scales: {
      x: { scale: () => scaleBand().padding(0.2) },
      y: { scale: scaleLinear, grid: true },
    },
    color: { domain: ["Food", "Transport"] },
    theme,
    focus: "group-x",
    tooltip,
  });
```

## Use the app theme

Import `shadcnTheme` from `@krak-stack/registry/charts/react` or `effectcnTheme` from `@krak-stack/registry/charts/html`. Both are optional and use the app’s `--foreground` for primary text, `--muted-foreground` for axis tick labels, `--border` for grid lines, and `--chart-1` through `--chart-5` for series colors. Set those tokens in your existing light and dark theme; the SVG picks up changes through CSS. The plot background is transparent.

## Rendering and accessibility

The previews start with `standardChartMotion` from `@krak-stack/registry/charts/motion`. The same renderer works on both platforms and uses TanStack’s `motion()` with a 240 ms ease-out. Tooltips inherit the transition; set `tooltip.motion: false` in the chart definition to disable tooltip motion only. The renderer respects reduced motion, skips resize animations, and does not replay the entrance on server-rendered SVG.

Use **Motion** to compare Standard, Spring (`springChartMotion`), Fade and tween (`liteChartMotion`), or None. Import either preset from the same `/charts/motion` entry point. **Rerender charts** replays the entrance with the current data. **Live data** updates the amounts every two seconds without remounting the charts; turn it off to pause at the current values.

Pass `renderer` explicitly on either platform to enable motion. To use standard SVG instead, omit `renderer` in Effect UI HTML or import `Chart` from `@tanstack/charts/react` in React.

The HTML adapter reserves the specified height on the server and mounts the interactive SVG in the browser. Width follows the container. Reuse the definition while its data and options stay the same; pass a new definition when they change.

Give the chart a descriptive `ariaLabel`. If readers need exact values, provide a table or text summary alongside it.
