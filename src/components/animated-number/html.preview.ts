import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AnimatedNumber } from "./html";
import { increment, initialValue, numberFormat } from "./index.preview";

const Message = UiSchema.TaggedEnum({ Increased: {}, Reset: {} });

export const Preview = Html.component({
  name: "AnimatedNumberPreview",
  model: Schema.Number,
  message: Message,
}).make({
  init: () => initialValue,
  update: {
    Increased: ({ model }) => model + increment,
    Reset: () => initialValue,
  },
  view: (h, value) =>
    h.div.class("grid justify-items-start gap-4").children(
      h.span
        .class("text-muted-foreground text-sm")
        .children(m.interactions_example_total()),
      AnimatedNumber(h, {
        props: {
          value,
          locale: getLocale(),
          format: numberFormat,
          className: "text-4xl font-semibold tabular-nums",
        },
      }),
      h.div.class("flex flex-wrap gap-2").children(
        Button(h, {
          variant: "outline",
          onPress: Message.Increased(),
        }).children(m.interactions_increase()),
        Button(h, { variant: "outline", onPress: Message.Reset() }).children(
          m.interactions_reset(),
        ),
      ),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_motion_help()),
    ),
});
