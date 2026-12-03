import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { CronInput } from "@krak-stack/registry/cron-input/html";

const Message = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "ScheduleMessage" });

export const Schedule = Html.component({
  name: "Schedule",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "0 9 * * 1-5",
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) =>
    CronInput(h, {
      props: {
        value,
        timeZone: "America/Toronto",
        referenceTime: new Date("2026-11-10T12:00:00Z"),
      },
      onEmit: (event) => event,
    }),
});
