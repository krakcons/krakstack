import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { TimezoneSelect } from "./html";
import { initialZone } from "./index.preview";
const Value = Schema.NullOr(Schema.String);
const Message = UiSchema.TaggedEnum({ Changed: { value: Value } });
export const Preview = Html.component({
  name: "TimezoneSelectPreview",
  model: Value,
  message: Message,
}).make({
  init: () => initialZone,
  update: (_$, { value }) => value,
  view: (h, value) =>
    h.div.class("grid min-w-0 gap-4").children(
      TimezoneSelect(h, {
        props: {
          value,
          label: m.new_components_timezone(),
          locale: getLocale(),
        },
        onEmit: (event) => Message.Changed({ value: event.value }),
      }),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.new_components_timezone_help()),
    ),
});
