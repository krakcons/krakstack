import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { AutoHeight } from "./html";

const Message = UiSchema.TaggedEnum({ Toggled: {} });

export const Preview = Html.component({
  name: "AutoHeightPreview",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { Toggled: ({ model }) => !model },
  view: (h, expanded) => {
    const id = h.id("content");
    return h.div.class("grid gap-4").children(
      Button(h, {
        variant: "outline",
        class: "justify-self-start",
        onPress: Message.Toggled(),
      })
        .attrs({
          "aria-expanded": expanded ? "true" : "false",
          "aria-controls": id,
        })
        .children(m.interactions_resize_content()),
      h.div.attr("id", id).children(
        AutoHeight(h, {
          props: { className: "rounded-lg border", contentClassName: "p-5" },
          slots: {
            content: [
              h.p.children(m.interactions_height_summary()),
              expanded &&
                h.p
                  .class("text-muted-foreground mt-4 text-sm leading-7")
                  .children(m.interactions_height_details()),
            ],
          },
        }),
      ),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_motion_help()),
    );
  },
});
