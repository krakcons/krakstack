import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { DateInput } from "./.";
import { DateInputEvents } from "../index";
import { datePreviewProps } from "../index.preview";

export const Preview = Html.component({
  name: "DateInputPreview",
  model: Schema.String,
  message: DateInputEvents,
}).make({
  init: () => "",
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) =>
    h.div.class("mx-auto w-full max-w-sm").children(
      DateInput(h, {
        props: { ...datePreviewProps(), value },
        onEmit: (event) => event,
      }),
    ),
});
