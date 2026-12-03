import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { EditingLocaleSwitcher, editingLocales } from "./html";

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
}).annotate({ identifier: "EditingLocaleSwitcherPreviewMessage" });
export const Preview = Html.component({
  name: "EditingLocaleSwitcherPreview",
  model: Schema.String,
  message: Message,
}).make({
  init: () => "en",
  update: { Changed: (_, { value }) => value },
  view: (h, value) =>
    EditingLocaleSwitcher(h, {
      props: { value, locale: getLocale(), locales: editingLocales },
      onEmit: { ValueChanged: Message.Changed },
    }),
});
