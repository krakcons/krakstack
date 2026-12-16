import { Chart } from "@tanstack/charts/react/core";
import { Component, View } from "effect/ui";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { React } from "@/lib/effect-ui-adapter/react";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { chartPreviews } from "../index.preview";
import {
  chartsPreviewBehaviours,
  ChartsPreviewMessage,
  chartsPreviewOptions,
  isPreviewMotion,
  previewMotionItems,
  previewRenderers,
  stackedPreviewRenderers,
} from "../model.preview";
import { shadcnTheme } from "./index";

const Model = Component.define(chartsPreviewOptions).make({
  ...chartsPreviewBehaviours,
  view: () => View.text(""),
});

export const Preview = () => {
  const locale = getLocale();
  const { model, send } = React.useView(Model, {});
  const renderer = previewRenderers[model.motion];
  const items = previewMotionItems();
  const container = useRef<HTMLDivElement>(null);
  const [initialWidth, setInitialWidth] = useState<number>();
  const { grouped, stacked, trend, breakdown } = useMemo(
    () => chartPreviews(shadcnTheme, locale, model.frame),
    [locale, model.frame],
  );

  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const width = element.clientWidth;
    if (width > 0) {
      setInitialWidth(width);
      return;
    }
    const measure = () => {
      const width = element.clientWidth;
      if (width === 0) return;
      observer.disconnect();
      setInitialWidth(width);
    };
    // A platform tab can mount while hidden. Wait for its first usable size.
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className="grid min-w-0 grid-cols-1 gap-8">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          items={items}
          value={model.motion}
          onValueChange={(motion) => {
            if (isPreviewMotion(motion))
              send(ChartsPreviewMessage.MotionSelected({ motion }));
          }}
        >
          <SelectTrigger aria-label={m.charts_motion()} size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => send(ChartsPreviewMessage.Rerendered())}
        >
          {m.charts_rerender()}
        </Button>
        <Button
          type="button"
          variant={model.live ? "secondary" : "outline"}
          size="sm"
          aria-pressed={model.live}
          onClick={() => send(ChartsPreviewMessage.LiveToggled())}
        >
          {m.charts_live_data()}
        </Button>
      </div>
      {Object.entries({ grouped, stacked }).map(([id, preview]) => (
        <figure key={id} className="min-w-0">
          <figcaption className="text-sm font-medium">
            {preview.ariaLabel}
          </figcaption>
          <div style={{ height: preview.height }}>
            {initialWidth !== undefined && (
              <Chart
                key={model.replay}
                {...preview}
                initialWidth={initialWidth}
                renderer={
                  id === "stacked"
                    ? stackedPreviewRenderers[model.motion]
                    : renderer
                }
              />
            )}
          </div>
        </figure>
      ))}
      <figure className="min-w-0">
        <figcaption className="text-sm font-medium">
          {trend.ariaLabel}
        </figcaption>
        <div style={{ height: trend.height }}>
          {initialWidth !== undefined && (
            <Chart
              key={model.replay}
              {...trend}
              initialWidth={initialWidth}
              renderer={renderer}
            />
          )}
        </div>
      </figure>
      <figure className="min-w-0">
        <figcaption className="text-sm font-medium">
          {breakdown.ariaLabel}
        </figcaption>
        <div style={{ height: breakdown.height }}>
          {initialWidth !== undefined && (
            <Chart
              key={model.replay}
              {...breakdown}
              initialWidth={initialWidth}
              renderer={renderer}
            />
          )}
        </div>
      </figure>
    </div>
  );
};
