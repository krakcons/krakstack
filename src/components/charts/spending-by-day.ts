import {
  barY,
  defineChart,
  group,
  stack,
  type ChartTheme,
} from "@tanstack/charts";
import { colorLegend, colorLegendItems } from "@tanstack/charts/legend";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { m } from "@/paraglide/messages";

export const spendingCategories = [
  "food",
  "transport",
  "shopping",
  "entertainment",
  "bills",
] as const;

export const spendingCategoryLabels = (locale: "en" | "fr") => ({
  food: m.charts_food({}, { locale }),
  transport: m.charts_transport({}, { locale }),
  shopping: m.charts_shopping({}, { locale }),
  entertainment: m.charts_entertainment({}, { locale }),
  bills: m.charts_bills({}, { locale }),
});

const spendingRows = [
  { day: 1, amounts: [42, 18, 26, 14, 36] },
  { day: 2, amounts: [24, 38, 12, 30, 20] },
  { day: 3, amounts: [55, 21, 44, 19, 28] },
  { day: 4, amounts: [36, 28, 53, 26, 47] },
  { day: 5, amounts: [62, 33, 19, 45, 22] },
];

export const spendingFrame = (frame: number) =>
  spendingRows.flatMap(({ day, amounts }) =>
    spendingCategories.map((category, index) => {
      const base = amounts[index];
      const factor =
        frame === 0 ? 1 : 1 + 0.4 * Math.sin(frame * (0.8 + index / 5) + day);
      return { day, category, amount: Math.round(base * factor) };
    }),
  );

export const makeSpendingByDay = (
  theme: ChartTheme,
  locale: "en" | "fr" = "en",
  rows = spendingFrame(0),
  layout: "grouped" | "stacked" = "grouped",
) => {
  const labels = spendingCategoryLabels(locale);
  const date = new Intl.DateTimeFormat(`${locale}-CA`, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const currency = new Intl.NumberFormat(`${locale}-CA`, {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  });
  const formatDay = (day: number) => date.format(Date.UTC(2026, 8, day));
  return defineChart({
    marks: [
      barY(rows, {
        x: "day",
        y: "amount",
        z: "category",
        color: "category",
        key: ({ day, category }) => `${day}:${category}`,
        radius: { end: 4 },
        ...(layout === "stacked"
          ? { layout: stack({ order: spendingCategories }) }
          : {
              layout: group({
                scale: scaleBand<(typeof spendingCategories)[number]>()
                  .domain(spendingCategories)
                  .paddingInner(0.1),
              }),
            }),
      }),
    ],
    scales: {
      x: {
        scale: () => scaleBand<number>().padding(0.2),
        axis: { line: false, ticks: { size: 0, format: formatDay } },
      },
      y: {
        scale: scaleLinear,
        grid: true,
        axis: {
          line: false,
          ticks: { format: (value) => currency.format(value) },
        },
      },
    },
    theme,
    color: {
      domain: spendingCategories,
      legend: colorLegend({
        placement: "bottom",
        items: colorLegendItems<(typeof spendingCategories)[number]>({
          label: { format: (category) => labels[category] },
        }),
      }),
    },
    focus: "group-x",
    tooltip: {
      use: tooltip,
      content: (points) => ({
        title: formatDay(points[0]?.datum.day ?? 1),
        rows: points.map(({ datum, color }) => ({
          label: labels[datum.category],
          value: currency.format(datum.amount),
          color,
        })),
      }),
    },
  });
};

export const spendingPreview = (
  theme: ChartTheme,
  locale: "en" | "fr",
  rows: ReturnType<typeof spendingFrame>,
) => ({
  definition: makeSpendingByDay(theme, locale, rows),
  ariaLabel: m.charts_spending_label({}, { locale }),
  height: 280,
});
