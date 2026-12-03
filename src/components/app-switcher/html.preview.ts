import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { BookOpen, Layers, MessagesSquare } from "lucide";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { AppSwitcher } from "./html";
import { appSwitcherExamples } from "./index.preview";

const icons = { book: BookOpen, layers: Layers, messages: MessagesSquare };
export const Preview = Html.component({
  name: "AppSwitcherPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    h.div.class("flex items-center justify-between gap-4").children(
      h.p
        .class("text-muted-foreground text-sm")
        .children(m.new_components_switcher_help()),
      AppSwitcher(h, {
        props: {
          locale: getLocale(),
          currentApp: "learning",
          items: appSwitcherExamples().map(({ icon, ...item }) => ({
            ...item,
            icon: icons[icon],
          })),
        },
      }),
    ),
});
