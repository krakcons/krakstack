import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { DatePicker } from "./html";
import { DatePickerEvents } from "./index";
import { datePreviewProps, initialDate } from "./index.preview";

export const Preview = Html.component({
  name: "DatePickerPreview",
  model: Schema.String,
  message: DatePickerEvents,
}).make({
  init: () => initialDate,
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) =>
    h.div
      .class("mx-auto w-full max-w-sm")
      .children(
        DatePicker(h, {
          props: { ...datePreviewProps(), value },
          onEmit: (event) => event,
        }),
      ),
});
