import { defineChart, lineY, type ChartTheme } from "@tanstack/charts";
import { colorLegend } from "@tanstack/charts/legend";
import { pie, polar, radialArc } from "@tanstack/charts/polar";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scalePoint } from "@tanstack/charts/scales/point";
import { tooltip } from "@tanstack/charts/tooltip";
import { m } from "@/paraglide/messages";
import {
  makeSpendingByDay,
  spendingCategories,
  spendingCategoryLabels,
  spendingFrame,
  spendingPreview,
} from "./spending-by-day";

export const chartPreviews = (
  theme: ChartTheme,
  locale: "en" | "fr",
  frame = 0,
) => {
  const date = new Intl.DateTimeFormat(`${locale}-CA`, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const currency = new Intl.NumberFormat(`${locale}-CA`, {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  });
  const formatAmount = (value: number) => currency.format(value);
  const amountScale = {
    scale: scaleLinear,
    grid: true,
    axis: { line: false, ticks: { format: formatAmount } },
  };
  const rows = spendingFrame(frame);
  const trend = [...new Set(rows.map(({ day }) => day))].map((day) => ({
    day: date.format(Date.UTC(2026, 8, day)),
    amount: rows.reduce(
      (total, row) => total + (row.day === day ? row.amount : 0),
      0,
    ),
  }));
  const labels = spendingCategoryLabels(locale);
  const totals = spendingCategories.map((category) => ({
    category: labels[category],
    amount: rows.reduce(
      (total, row) => total + (row.category === category ? row.amount : 0),
      0,
    ),
  }));
  const slices = pie(totals, { value: "amount" });

  return {
    grouped: spendingPreview(theme, locale, rows),
    stacked: {
      definition: makeSpendingByDay(theme, locale, rows, "stacked"),
      ariaLabel: m.charts_stacked_spending({}, { locale }),
      height: 280,
    },
    trend: {
      definition: defineChart({
        marks: [
          lineY(trend, {
            x: "day",
            y: "amount",
            points: true,
            stroke: theme.palette[0],
          }),
        ],
        scales: {
          x: { scale: () => scalePoint().padding(0.2), axis: { line: false } },
          y: amountScale,
        },
        theme,
        tooltip,
      }),
      ariaLabel: m.charts_daily_total({}, { locale }),
      height: 240,
    },
    breakdown: {
      definition: defineChart({
        marks: [
          polar({
            marks: [
              radialArc(slices, {
                key: "category",
                color: "category",
                startAngle: "startAngle",
                endAngle: "endAngle",
              }),
            ],
            scales: { angle: null, radius: null },
            inset: 8,
          }),
        ],
        scales: { x: null, y: null },
        color: {
          domain: totals.map(({ category }) => category),
          legend: colorLegend({ placement: "bottom" }),
        },
        theme,
        tooltip: {
          use: tooltip,
          content: ([point]) => ({
            rows: point
              ? [
                  {
                    label: point.datum.category,
                    value: formatAmount(point.datum.amount),
                    color: point.color,
                  },
                ]
              : [],
          }),
        },
      }),
      ariaLabel: m.charts_category_total({}, { locale }),
      height: 240,
    },
  };
};
