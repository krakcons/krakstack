import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { TimePicker } from "./html";
import { initialTime, timePreviewProps } from "./index.preview";

const Message = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
  Toggled: {},
}).annotate({ identifier: "TimePickerPreviewMessage" });

export const Preview = Html.component({
  name: "TimePickerPreview",
  model: Schema.Struct({
    value: Schema.String,
    hourCycle: Schema.Literals([12, 24]),
  }).annotate({ identifier: "TimePickerPreviewModel" }),
  message: Message,
}).make({
  init: () => ({ value: initialTime, hourCycle: 12 }),
  update: {
    ValueChanged: ($, { value }) => $.evolve({ value }),
    Toggled: ($) => $.evolve({ hourCycle: $.model.hourCycle === 12 ? 24 : 12 }),
  },
  view: (h, model) =>
    h.div.class("mx-auto grid w-full max-w-sm gap-4").children(
      TimePicker(h, {
        props: { ...timePreviewProps(), ...model },
        onEmit: (event) => event,
      }),
      Button(h, {
        variant: "outline",
        props: { type: "button" },
        onPress: Message.Toggled(),
      })
        .attr("aria-pressed", model.hourCycle === 24 ? "true" : "false")
        .children(m.time_picker_demo_24_hour()),
    ),
});
