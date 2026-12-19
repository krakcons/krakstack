import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { BookOpen, Package } from "lucide";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { SearchMenu } from "./.";
import { searchMenuExample } from "../index.preview";

const icons = { book: BookOpen, package: Package };
const Message = UiSchema.TaggedEnum({ Picked: { id: Schema.String } }).annotate(
  { identifier: "SearchMenuPreviewMessage" },
);
export const Preview = Html.component({
  name: "SearchMenuPreview",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "",
  update: { Picked: (_, { id }) => id },
  view: (h, selection) => {
    const { heading, items } = searchMenuExample();
    return h.div.class("space-y-3").children(
      SearchMenu(h, {
        props: {
          locale: getLocale(),
          shortcutScope: "trigger",
          placeholder: m.home_browse_registry(),
          groups: [
            {
              heading,
              items: items.map(({ icon, ...item }) => ({
                ...item,
                icon: icons[icon],
              })),
            },
          ],
        },
        onEmit: {
          OpenChanged: () => undefined,
          Closed: () => undefined,
          QueryChanged: () => undefined,
          Selected: Message.Picked,
        },
      }),
      h.output.children(items.find((item) => item.id === selection)?.label),
    );
  },
});
