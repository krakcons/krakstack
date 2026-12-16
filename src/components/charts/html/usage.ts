import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Chart, effectcnTheme } from "@krak-stack/registry/charts/html";
import { standardChartMotion } from "@krak-stack/registry/charts/motion";
import { makeSpendingByDay } from "../spending-by-day";

const spendingByDay = makeSpendingByDay(effectcnTheme);
export const SpendingChart = Html.component({
  name: "SpendingChart",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    Chart(h, {
      definition: spendingByDay,
      renderer: standardChartMotion,
      ariaLabel: "September spending by category",
      height: 280,
    }),
});
