import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { PresenceTransition } from "./html";

const Message = UiSchema.TaggedEnum({ Toggled: {} });

export const Preview = Html.component({
  name: "PresenceTransitionPreview",
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => true,
  update: { Toggled: ({ model }) => !model },
  view: (h, open) => {
    const id = h.id("content");
    return h.div.class("grid gap-4").children(
      Button(h, {
        variant: "outline",
        class: "justify-self-start",
        onPress: Message.Toggled(),
      })
        .attrs({
          "aria-expanded": open ? "true" : "false",
          "aria-controls": id,
        })
        .children(m.interactions_toggle_content()),
      h.div
        .attr("id", id)
        .class("min-h-24")
        .children(
          PresenceTransition(h, {
            props: { open },
            slots: {
              content: h.div
                .class("bg-muted/30 rounded-lg border p-5")
                .children(m.interactions_presence_content()),
            },
          }),
        ),
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.interactions_motion_help()),
    );
  },
});
