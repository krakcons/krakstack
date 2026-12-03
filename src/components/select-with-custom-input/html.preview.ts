import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { SelectWithCustomInput } from "./html";
import { SelectWithCustomInputValueSchema } from "./schema";
import { customOptions } from "./index.preview";
const Value = Schema.NullOr(SelectWithCustomInputValueSchema);
const Message = UiSchema.TaggedEnum({ Changed: { value: Value } });
export const Preview = Html.component({
  name: "SelectWithCustomInputPreview",
  model: Value,
  message: Message,
}).make({
  init: () => null,
  update: (_$, { value }) => value,
  view: (h, value) =>
    h.div.class("mx-auto w-full max-w-sm").children(
      SelectWithCustomInput(h, {
        props: {
          value,
          label: m.custom_select_demo_label(),
          description: m.custom_select_demo_help(),
          locale: getLocale(),
          options: customOptions(),
        },
        onEmit: ({ value }) => Message.Changed({ value }),
      }),
    ),
});
