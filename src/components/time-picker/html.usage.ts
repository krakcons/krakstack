import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { TimePicker } from "@krak-stack/registry/time-picker/html";

const Message = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "AppointmentTimeMessage" });

export const AppointmentTime = Html.component({
  name: "AppointmentTime",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "09:30",
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) =>
    TimePicker(h, {
      props: {
        value,
        name: "appointment-time",
        min: "09:00",
        max: "17:30",
        minuteStep: 15,
      },
      onEmit: (event) => event,
    }),
});
