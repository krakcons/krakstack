import { svgChartRenderer } from "@tanstack/charts/svg/renderer";
import { Schema, Stream } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";
import { m } from "@/paraglide/messages";
import {
  liteChartMotion,
  motionFromZero,
  springChartMotion,
  standardChartMotion,
} from "./motion";

export const ChartsPreviewMotion = Schema.Literals([
  "standard",
  "spring",
  "lite",
  "none",
]).annotate({ identifier: "ChartsPreviewMotion" });
export const isPreviewMotion = Schema.is(ChartsPreviewMotion);

export const previewRenderers = {
  standard: standardChartMotion,
  spring: springChartMotion,
  lite: liteChartMotion,
  none: svgChartRenderer,
};

export const stackedPreviewRenderers = {
  ...previewRenderers,
  standard: motionFromZero(standardChartMotion),
  spring: motionFromZero(springChartMotion),
};

export const previewMotionItems = () =>
  [
    { value: "standard", label: m.charts_motion_standard() },
    { value: "spring", label: m.charts_motion_spring() },
    { value: "lite", label: m.charts_motion_lite() },
    { value: "none", label: m.charts_motion_none() },
  ] as const;

export const ChartsPreviewMessage = UiSchema.TaggedEnum({
  MotionSelected: { motion: ChartsPreviewMotion },
  Rerendered: {},
  LiveToggled: {},
  Ticked: {},
});

const Model = Schema.Struct({
  motion: ChartsPreviewMotion,
  frame: Schema.Int,
  replay: Schema.Int,
  live: Schema.Boolean,
}).annotate({ identifier: "ChartsPreviewModel" });

export const chartsPreviewOptions = {
  name: "ChartsPreview",
  model: Model,
  message: ChartsPreviewMessage,
} as const;

const tick = Subscription.make(
  "spending-tick",
  Stream.tick("2 seconds").pipe(
    Stream.drop(1),
    Stream.as(ChartsPreviewMessage.Ticked()),
  ),
);

export const chartsPreviewBehaviours = {
  init: (): typeof Model.Type => ({
    motion: "standard",
    frame: 0,
    replay: 0,
    live: false,
  }),
  update: Component.define(chartsPreviewOptions).update({
    MotionSelected: ({ model }, { motion }) => ({
      ...model,
      motion,
      replay: motion === model.motion ? model.replay : model.replay + 1,
    }),
    Rerendered: ({ model }) => ({ ...model, replay: model.replay + 1 }),
    LiveToggled: ({ model }) => ({ ...model, live: !model.live }),
    Ticked: ({ model }) =>
      model.live ? { ...model, frame: model.frame + 1 } : model,
  }),
  subscriptions: ({ model }: { model: typeof Model.Type }) => [
    model.live && tick,
  ],
};
