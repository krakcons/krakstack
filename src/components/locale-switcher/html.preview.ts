import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { LocaleSwitcher, locales } from "./html";

const Message = UiSchema.TaggedEnum({
  Changed: { locale: Schema.String },
}).annotate({ identifier: "LocaleSwitcherPreviewMessage" });
export const Preview = Html.component({
  name: "LocaleSwitcherPreview",
  model: Schema.String,
  message: Message,
}).make({
  init: () => getLocale(),
  update: { Changed: (_, { locale }) => locale },
  view: (h, locale) =>
    h.div
      .class("flex items-center gap-3")
      .children(
        LocaleSwitcher(h, {
          props: { locale, locales },
          onEmit: { LocaleChanged: Message.Changed },
        }),
        h.output.children(m.current_locale({ locale })),
      ),
});
