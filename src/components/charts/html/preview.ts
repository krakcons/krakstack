import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Select } from "effect/ui/kit";
import { Button } from "@/components/effectcn/button";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectLabel,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { chartPreviews } from "../index.preview";
import {
  chartsPreviewBehaviours,
  ChartsPreviewMessage,
  chartsPreviewOptions,
  ChartsPreviewMotion,
  isPreviewMotion,
  previewMotionItems,
  previewRenderers,
  stackedPreviewRenderers,
} from "../model.preview";
import { Chart, effectcnTheme } from "./index";

const MotionPickerMessage = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { motion: ChartsPreviewMotion },
});
const MotionPickerEvent = UiSchema.TaggedEnum({
  Changed: { motion: ChartsPreviewMotion },
});

const MotionPicker = Html.component({
  name: "ChartsPreviewMotionPicker",
  props: Schema.Struct({ motion: ChartsPreviewMotion }).annotate({
    identifier: "ChartsPreviewMotionPickerProps",
  }),
  model: Schema.Boolean,
  message: MotionPickerMessage,
  events: MotionPickerEvent,
  restore: false,
}).make({
  init: () => false,
  update: {
    OpenChanged: ($, { open }) => $.set(open),
    Picked: ($, { motion }) =>
      $.set(false).emit(MotionPickerEvent.Changed({ motion })),
  },
  view: (h, open) => {
    const items = previewMotionItems();
    return Select(h, {
      props: {
        open,
        items,
        value: h.props.motion,
        alignItemWithTrigger: false,
        modal: false,
      },
      onEmit: {
        RequestedOpen: () => MotionPickerMessage.OpenChanged({ open: true }),
        RequestedClose: () => MotionPickerMessage.OpenChanged({ open: false }),
        Picked: ({ value }) =>
          isPreviewMotion(value)
            ? MotionPickerMessage.Picked({ motion: value })
            : undefined,
        Settled: () => undefined,
      },
      view: (select) =>
        h.div.children(
          SelectLabel(h, select, { class: "sr-only" }).children(
            m.charts_motion(),
          ),
          SelectTrigger(h, select, { size: "sm" }).children(
            SelectValue(h, select),
            SelectIcon(h, select),
          ),
          SelectPositioner(h, select).children(
            SelectPopup(h, select, { size: "sm" }).children(
              SelectList(h, select).children(
                items.map(({ value, label }) =>
                  SelectItem(h, select, { value }).children(
                    SelectItemText(h, select).children(label),
                    SelectItemIndicator(h, select, { value }),
                  ),
                ),
              ),
            ),
          ),
        ),
    });
  },
});

export const Preview = Html.component(chartsPreviewOptions).make({
  ...chartsPreviewBehaviours,
  view: (h, model) => {
    const renderer = previewRenderers[model.motion];
    const replayKey = String(model.replay);
    const { grouped, stacked, trend, breakdown } = chartPreviews(
      effectcnTheme,
      getLocale(),
      model.frame,
    );
    return h.div.class("grid min-w-0 grid-cols-1 gap-8").children(
      h.div.class("flex flex-wrap items-center gap-2").children(
        MotionPicker(h, {
          props: { motion: model.motion },
          onEmit: {
            Changed: ({ motion }) =>
              ChartsPreviewMessage.MotionSelected({ motion }),
          },
        }),
        Button(h, {
          variant: "outline",
          size: "sm",
          onPress: ChartsPreviewMessage.Rerendered(),
        }).children(m.charts_rerender()),
        Button(h, {
          variant: model.live ? "secondary" : "outline",
          size: "sm",
          onPress: ChartsPreviewMessage.LiveToggled(),
        })
          .attr("aria-pressed", model.live ? "true" : "false")
          .children(m.charts_live_data()),
      ),
      Object.entries({ grouped, stacked }).map(([id, preview]) =>
        h.figure
          .key(id)
          .class("min-w-0")
          .children(
            h.figcaption.class("text-sm font-medium").children(preview.ariaLabel),
            Chart(h, {
              ...preview,
              renderer:
                id === "stacked"
                  ? stackedPreviewRenderers[model.motion]
                  : renderer,
            }).key(replayKey),
          ),
      ),
      h.figure
        .class("min-w-0")
        .children(
          h.figcaption.class("text-sm font-medium").children(trend.ariaLabel),
          Chart(h, { ...trend, renderer }).key(replayKey),
        ),
      h.figure
        .class("min-w-0")
        .children(
          h.figcaption
            .class("text-sm font-medium")
            .children(breakdown.ariaLabel),
          Chart(h, { ...breakdown, renderer }).key(replayKey),
        ),
    );
  },
});
