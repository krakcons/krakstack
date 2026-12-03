import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { ThemeSwitcher, type Theme } from "./html";
import { ThemeSchema } from "./schema";

const Message = UiSchema.TaggedEnum({
  Changed: { value: ThemeSchema },
}).annotate({ identifier: "ThemeSwitcherPreviewMessage" });
export const Preview = Html.component({
  name: "ThemeSwitcherPreview",
  model: ThemeSchema,
  message: Message,
}).make({
  init: (): Theme => "system",
  update: { Changed: (_, { value }) => value },
  view: (h, value) =>
    ThemeSwitcher(h, {
      props: { value, locale: getLocale() },
      onEmit: { ThemeChanged: Message.Changed },
    }),
});
