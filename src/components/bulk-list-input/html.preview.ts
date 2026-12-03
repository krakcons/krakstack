import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { BulkListInput, parseBulkList } from "./html";
import { initialText, listOptions } from "./index.preview";
const Message = UiSchema.TaggedEnum({ Changed: { value: Schema.String } });
export const Preview = Html.component({
  name: "BulkListInputPreview",
  model: Schema.String,
  message: Message,
}).make({
  init: () => initialText,
  update: (_$, { value }) => value,
  view: (h, value) => {
    const id = h.id("value");
    const result = parseBulkList(value, listOptions);
    return h.div.class("mx-auto grid max-w-lg gap-3").children(
      BulkListInput(h, {
        props: {
          id,
          value,
          rows: 4,
          spellCheck: false,
          label: m.new_components_recipients(),
        },
        onEmit: (event) =>
          event._tag === "ValueChanged"
            ? Message.Changed({ value: event.value })
            : undefined,
      }),
      h.p
        .attr("role", "status")
        .class("text-muted-foreground text-sm")
        .children(
          m.new_components_list_summary({
            count: result.items.length,
            duplicates: result.duplicates,
          }),
        ),
      h.p
        .class("text-muted-foreground text-xs")
        .children(m.new_components_list_help()),
    );
  },
});
