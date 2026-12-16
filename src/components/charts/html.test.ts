// @vitest-environment jsdom
import { expect, it } from "@effect/vitest";
import { barY, defineChart } from "@tanstack/charts";
import { scaleBand } from "@tanstack/charts/scales/band";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { Effect, Schema } from "effect";
import { BrowserHost, Html, HtmlHydrate, HtmlServer } from "effect/ui/html";
import { vi } from "vitest";
import { Chart } from "./html";

const first = defineChart({ marks: [], scales: { x: null, y: null } });
const second = defineChart({
  marks: [],
  scales: { x: null, y: null },
  theme: { background: "red" },
});
const App = Html.component({
  name: "ChartLifecycleTest",
  props: Schema.Struct({ changed: Schema.Boolean }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    Chart(h, {
      definition: h.props.changed ? second : first,
      ariaLabel: h.props.changed ? "New chart" : "Initial chart",
      height: h.props.changed ? 320 : 280,
    }),
});

it.effect(
  "hydrates, updates the existing chart, and destroys it on unmount",
  () =>
    Effect.gen(function* () {
      const props = { changed: false };
      const { html, state, failures } = yield* HtmlServer.renderToHtml(
        App,
        props,
      );
      expect(failures).toEqual([]);

      const target = document.body.appendChild(document.createElement("div"));
      yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
      target.innerHTML = html;
      expect(target.querySelector("svg")).toBeNull();
      const node = target.querySelector("div")!;
      const addListener = vi.spyOn(node, "addEventListener");
      const removeListener = vi.spyOn(node, "removeEventListener");
      yield* Effect.scoped(
        Effect.gen(function* () {
          const root = yield* HtmlHydrate.hydrateEffect(
            App,
            props,
            target,
            state,
            {
              head: false,
            },
          );
          yield* root.adopted;
          const svg = node.querySelector("svg");
          expect(svg?.getAttribute("aria-label")).toBe("Initial chart");
          expect(svg?.getAttribute("viewBox")).toMatch(/ 280$/);

          root.setProps({ changed: true });
          yield* Effect.promise(() =>
            vi.waitFor(() => {
              const rendered = node.querySelector("svg");
              expect(rendered?.getAttribute("aria-label")).toBe("New chart");
              expect(rendered?.getAttribute("viewBox")).toMatch(/ 320$/);
              expect(rendered?.querySelector('[fill="red"]')).toBeTruthy();
            }),
          );
          expect(target.firstElementChild).toBe(node);
          expect(
            addListener.mock.calls.filter(([type]) => type === "keydown"),
          ).toHaveLength(1);
        }),
      );
      const keydown = addListener.mock.calls.find(
        ([type]) => type === "keydown",
      );
      expect(removeListener).toHaveBeenCalledWith("keydown", keydown?.[1]);
    }),
);

const coloredChart = (color: string) =>
  defineChart({
    marks: [
      barY([{ day: "Monday", amount: 1 }], {
        x: "day",
        y: "amount",
        fill: "url(#series)",
      }),
    ],
    scales: { x: { scale: scaleBand }, y: { scale: scaleLinear } },
    gradients: [
      {
        id: "series",
        stops: [
          { offset: 0, color },
          { offset: 1, color: "black" },
        ],
      },
    ],
  });
const redChart = coloredChart("red");
const blueChart = coloredChart("blue");
const greenChart = coloredChart("green");
const GradientCharts = Html.component({
  name: "GradientCharts",
  props: Schema.Struct({ changed: Schema.Boolean }).annotate({
    identifier: "GradientChartsProps",
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.children(
      Chart(h, {
        definition: h.props.changed ? greenChart : redChart,
        ariaLabel: "First gradient chart",
        height: 200,
      }),
      Chart(h, {
        definition: blueChart,
        ariaLabel: "Second gradient chart",
        height: 200,
      }),
    ),
});

it.effect("scopes gradients per chart and preserves the IDs on update", () =>
  Effect.gen(function* () {
    const target = document.body.appendChild(document.createElement("div"));
    yield* Effect.addFinalizer(() => Effect.sync(() => target.remove()));
    const root = yield* BrowserHost.mountEffect(
      GradientCharts,
      { changed: false },
      target,
      { head: false },
    );
    yield* root.adopted;

    const gradient = (label: string, color: string) => {
      const svg = target.querySelector(`svg[aria-label="${label}"]`)!;
      const resource = svg.querySelector("linearGradient")!;
      expect(resource.firstElementChild?.getAttribute("stop-color")).toBe(
        color,
      );
      expect(svg.querySelector(`[fill="url(#${resource.id})"]`)).toBeTruthy();
      return resource.id;
    };
    const firstId = gradient("First gradient chart", "red");
    const secondId = gradient("Second gradient chart", "blue");
    expect(firstId).not.toBe(secondId);

    root.setProps({ changed: true });
    yield* Effect.promise(() =>
      vi.waitFor(() => {
        expect(gradient("First gradient chart", "green")).toBe(firstId);
        expect(gradient("Second gradient chart", "blue")).toBe(secondId);
      }),
    );
  }),
);
