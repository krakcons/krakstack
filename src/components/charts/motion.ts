import type {
  ChartScene,
  ChartValue,
  SceneNode,
  UniversalChartRenderer,
} from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { motionLite } from "@tanstack/charts/motion/lite";

export const standardChartMotion = motion({
  initial: true,
  transition: { type: "tween", duration: 240, easing: "ease-out" },
  respectReducedMotion: true,
});

export const springChartMotion = motion({
  initial: true,
  transition: { type: "spring", stiffness: 170, damping: 18, mass: 1 },
  respectReducedMotion: true,
});

export const liteChartMotion = motionLite({
  duration: 240,
  easing: "ease-out",
  respectReducedMotion: true,
});

export interface MotionFromZeroOptions {
  /** Limit the entrance to these bar marks. Defaults to all bars. */
  readonly markIds?: readonly string[];
  /** Value axis: `y` for `barY`, `x` for `barX`. */
  readonly axis?: "x" | "y";
  /** Use `always` to replay adopted SVG; use `false` to leave the renderer unchanged. */
  readonly initial?: boolean | "always";
  readonly respectReducedMotion?: boolean;
}

const collapseBars = <Datum, X extends ChartValue, Y extends ChartValue>(
  scene: ChartScene<Datum, X, Y>,
  markIds: ReadonlySet<string> | undefined,
  axis: "x" | "y",
): ChartScene<Datum, X, Y> => {
  const scale = scene.scales[axis];
  const zero = scale?.map(0) ?? Number.NaN;
  if (!Number.isFinite(zero)) return scene;
  const keys = new Set(
    scene.points
      .filter(({ markId }) => !markIds || markIds.has(markId))
      .map(({ key }) => key),
  );
  const collapsed = new Set<string>();
  const collapse = (node: SceneNode): SceneNode => {
    if (node.kind === "group") {
      if (node.className?.split(/\s+/).includes(`ts-chart__bar-${axis}`)) {
        return { ...node, children: node.children.map(collapseRect) };
      }
      return { ...node, children: node.children.map(collapse) };
    }
    return node;
  };
  const collapseRect = (node: SceneNode): SceneNode => {
    if (node.kind !== "rect" || !keys.has(node.key)) return node;
    collapsed.add(node.key);
    const rect = axis === "y"
      ? { ...node, y: zero, height: 0 }
      : { ...node, x: zero, width: 0 };
    // Keep the seed geometry, not the original segment's internal baseline.
    for (const key of Object.getOwnPropertySymbols(rect)) {
      Reflect.deleteProperty(rect, key);
    }
    return rect;
  };
  const nodes = scene.nodes.map(collapse);
  if (collapsed.size === 0) return scene;
  return {
    ...scene,
    nodes,
    points: scene.points.map((point) =>
      !collapsed.has(point.key)
        ? point
        : axis === "y"
          ? { ...point, y: zero, y1Value: 0 }
          : { ...point, x: zero, x1Value: 0 },
    ),
  };
};

/** Wrap a TanStack motion renderer so bars enter from a shared zero baseline. */
export const motionFromZero = (
  base: UniversalChartRenderer,
  {
    markIds,
    axis = "y",
    initial = true,
    respectReducedMotion = true,
  }: MotionFromZeroOptions = {},
): UniversalChartRenderer => {
  if (!initial) return base;
  const marks = markIds ? new Set(markIds) : undefined;
  const renderer: UniversalChartRenderer = {
    ...base,
    mount<Datum, X extends ChartValue, Y extends ChartValue>(
      container: HTMLElement,
      requestRender: (force?: boolean) => void,
    ) {
      let seed =
        initial === "always" || container.firstElementChild?.localName !== "svg";
      const surface = base.mount<Datum, X, Y>(container, requestRender);
      const render = surface.render.bind(surface);
      const renderFromZero: typeof render = (scene, renderOptions) => {
        if (seed) {
          seed = false;
          const reduced = respectReducedMotion &&
            container.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
          if (!reduced) {
            // Seed the keyed transition with bars collapsed at zero.
            const start = collapseBars(scene, marks, axis);
            if (start !== scene) render(start, renderOptions);
          }
        }
        render(scene, renderOptions);
      };
      return Object.assign(surface, { renderer, render: renderFromZero });
    },
  };
  return renderer;
};
