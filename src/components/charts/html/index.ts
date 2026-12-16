import type {
  ChartRenderer,
  ChartValue,
  DomChartDefinition,
} from "@tanstack/charts";
import { mountChartRenderer } from "@tanstack/charts/renderer";
import { svgChartRenderer } from "@tanstack/charts/svg/renderer";
import { Effect, Schema, Stream } from "effect";
import { Component, Mount, type View } from "effect/ui";
import type { Html } from "effect/ui/html";

export { shadcnChartTheme as effectcnTheme } from "../theme";

export interface ChartProps<
  TDatum,
  TXValue extends ChartValue = ChartValue,
  TYValue extends ChartValue = ChartValue,
> {
  readonly definition: DomChartDefinition<TDatum, TXValue, TYValue>;
  readonly ariaLabel: string;
  readonly height: number;
  readonly renderer?: ChartRenderer<
    NoInfer<TDatum>,
    NoInfer<TXValue>,
    NoInfer<TYValue>
  >;
}

const MountChart = Mount.make(
  "Chart/Mount",
  {
    args: {
      // TanStack definitions contain functions; pass them by identity.
      definition: Schema.Any,
      renderer: Schema.optional(Schema.Any),
      ariaLabel: Schema.String,
      height: Schema.Finite,
    },
  },
  (node: HTMLDivElement, initial, changes) =>
    Effect.gen(function* () {
      // SVG fragment references are document-wide. Keep one prefix for this mount.
      const idPrefix = yield* Effect.sync(
        () =>
          `krak-chart-${crypto.getRandomValues(new Uint32Array(4)).join("-")}`,
      );
      const host = yield* Effect.acquireRelease(
        Effect.sync(() =>
          mountChartRenderer(node, {
            ...initial,
            idPrefix,
            renderer: initial.renderer ?? svgChartRenderer,
          }),
        ),
        (chart) => Effect.sync(() => chart.destroy()),
      );
      let current = initial;
      yield* Stream.runForEach(changes, (options) =>
        Effect.sync(() => {
          if (
            options.definition === current.definition &&
            options.renderer === current.renderer &&
            options.ariaLabel === current.ariaLabel &&
            options.height === current.height
          )
            return;
          host.update({
            ...options,
            idPrefix,
            renderer: options.renderer ?? svgChartRenderer,
          });
          current = options;
        }),
      );
      return Component.noop;
    }).pipe(Effect.scoped),
);

/** Render a TanStack SVG chart in an Effect UI HTML view. */
export const Chart = <
  Msg,
  Props,
  TDatum,
  TXValue extends ChartValue,
  TYValue extends ChartValue,
>(
  h: Pick<View.WithTags<Msg, Props, Html.Elements>, "div">,
  props: ChartProps<TDatum, TXValue, TYValue>,
) =>
  h.div
    .style({ minWidth: "0", height: `${props.height}px` })
    .onMount(MountChart(props));
