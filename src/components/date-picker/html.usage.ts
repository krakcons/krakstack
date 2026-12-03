import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { DatePicker } from "@krak-stack/registry/date-picker/html";

const Message = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "AppointmentDateMessage" });

export const AppointmentDate = Html.component({
  name: "AppointmentDate",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "2026-11-11",
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) =>
    DatePicker(h, {
      props: {
        value,
        min: "2026-01-01",
        max: "2027-12-31",
        name: "appointment",
      },
      onEmit: (event) => event,
    }),
});
