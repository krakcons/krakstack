// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { barX, barY, defineChart } from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { createChartRuntime } from "@tanstack/charts/runtime";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { vi } from "vitest";
import { motionFromZero, springChartMotion, standardChartMotion } from "./motion";

const rows = [
  { month: "Jan", category: "A", amount: 10 },
  { month: "Jan", category: "B", amount: 20 },
  { month: "Jan", category: "C", amount: -5 },
];

it.each([
  ["spring", springChartMotion],
  ["tween", standardChartMotion],
] as const)("starts a vertical stack at zero with %s motion", (_name, renderer) => {
  const scene = createChartRuntime().render(defineChart({
    marks: [barY(rows, { id: "stack", x: "month", y: "amount", color: "category" })],
    scales: { x: { scale: scaleBand }, y: { scale: scaleLinear } },
  }), { width: 320, height: 200 });
  const frame = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
  const container = document.createElement("div");
  const surface = motionFromZero(renderer).mount(container, () => {});
  try {
    surface.render(scene, { ariaLabel: "Stack" });
    const bars = [...container.querySelectorAll("rect[fill]")];
    expect(bars).toHaveLength(3);
    expect(bars.map((bar) => Number(bar.getAttribute("height")))).toEqual([0, 0, 0]);
    for (const bar of bars) expect(Number(bar.getAttribute("y"))).toBeCloseTo(scene.scales.y.map(0));
    expect(frame).toHaveBeenCalled();
  } finally {
    surface.destroy();
    frame.mockRestore();
  }
});

it("paints the final horizontal bars when entrance motion is disabled", () => {
  const scene = createChartRuntime().render(defineChart({
    marks: [barX(rows, { id: "stack", y: "month", x: "amount", color: "category" })],
    scales: { x: { scale: scaleLinear }, y: { scale: scaleBand } },
  }), { width: 320, height: 200 });
  const container = document.createElement("div");
  const renderer = motion({ initial: false });
  expect(motionFromZero(renderer, { initial: false })).toBe(renderer);
  const surface = motionFromZero(renderer, { markIds: ["stack"], axis: "x", initial: false }).mount(container, () => {});
  try {
    surface.render(scene, { ariaLabel: "Stack" });
    const bars = [...container.querySelectorAll("rect[fill]")];
    expect(bars).toHaveLength(3);
    for (const bar of bars) expect(Number(bar.getAttribute("width"))).toBeGreaterThan(0);
  } finally {
    surface.destroy();
  }
});
