import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { EditingLocaleSwitcher } from "@krak-stack/registry/editing-locale-switcher/html";

const Message = UiSchema.TaggedEnum({ Changed: { value: Schema.String } });
export const EditingLanguage = Html.component({
  name: "EditingLanguage",
  props: Schema.Struct({ uiLocale: Schema.String }),
  model: Schema.String,
  message: Message,
}).make({
  init: () => "en",
  update: { Changed: (_, { value }) => value },
  view: (h, value) =>
    EditingLocaleSwitcher(h, {
      props: { value, locale: h.props.uiLocale, locales: ["en", "fr"] },
      onEmit: { ValueChanged: Message.Changed },
    }),
});
