import { Chart } from "@tanstack/charts/react/core";
import { standardChartMotion } from "@krak-stack/registry/charts/motion";
import { shadcnTheme } from "@krak-stack/registry/charts/react";
import { makeSpendingByDay } from "../spending-by-day";

const spendingByDay = makeSpendingByDay(shadcnTheme);
export const SpendingChart = () => (
  <Chart
    definition={spendingByDay}
    renderer={standardChartMotion}
    ariaLabel="September spending by category"
    height={280}
  />
);
