import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Button } from "@/components/effectcn/button";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { NotificationMenu } from "./html";
import { notificationExamples } from "./index.preview";

const Ids = Schema.Array(Schema.String);
const Message = UiSchema.TaggedEnum({
  Read: { ids: Ids },
  Archive: { ids: Ids },
  Reset: {},
});
const initial = { read: [], archived: ["export"], revision: 0 };
export const Preview = Html.component({
  name: "NotificationMenuPreview",
  model: Schema.Struct({ read: Ids, archived: Ids, revision: Schema.Int }),
  message: Message,
}).make({
  init: () => initial,
  update: {
    Read: ($, { ids }) =>
      $.evolve({ read: [...new Set([...$.model.read, ...ids])] }),
    Archive: ($, { ids }) =>
      $.evolve({ archived: [...new Set([...$.model.archived, ...ids])] }),
    Reset: ($) => $.evolve({ ...initial, revision: $.model.revision + 1 }),
  },
  view: (h, model) =>
    h.section
      .class("grid gap-2 rounded-lg border bg-[var(--surface-strong)] p-6")
      .children(
        h.h3
          .class("font-semibold")
          .children(m.notification_menu_preview_title()),
        h.p
          .class("text-muted-foreground text-sm")
          .children(m.notification_menu_preview_description()),
        h.div.class("flex min-h-40 items-center justify-center gap-4").children(
          NotificationMenu(h, {
            key: String(model.revision),
            props: {
              locale: getLocale(),
              notifications: notificationExamples(model.read, model.archived),
              canArchive: true,
            },
            onEmit: {
              OpenChanged: () => undefined,
              MarkRead: ({ ids }) => Message.Read({ ids }),
              Archive: ({ ids }) => Message.Archive({ ids }),
            },
          }),
          Button(h, {
            variant: "outline",
            props: { type: "button" },
            onPress: Message.Reset(),
          }).children(m.notification_menu_preview_reset()),
        ),
      ),
});
