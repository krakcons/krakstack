import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { IconInput } from "./html";
import { initialIcon } from "./index.preview";
const Message = UiSchema.TaggedEnum({ Changed: { value: Schema.String } });
export const Preview = Html.component({
  name: "IconInputPreview",
  model: Schema.String,
  message: Message,
}).make({
  init: () => initialIcon,
  update: (_$, { value }) => value,
  view: (h, value) =>
    h.div
      .class("flex items-center gap-3")
      .children(
        IconInput(h, {
          props: { value },
          onEmit: (event) => Message.Changed({ value: event.value }),
        }),
        h.output
          .class(
            "text-muted-foreground bg-background rounded px-2 py-1 font-mono text-sm",
          )
          .children(value),
      ),
});
