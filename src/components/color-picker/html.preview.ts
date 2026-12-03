import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { ColorPicker } from "./html";
import { ColorPickerEvents } from "./index";
import { colorPreviewProps, initialPreviewColor } from "./index.preview";

export const Preview = Html.component({
  name: "ColorPickerPreview",
  model: Schema.String,
  message: ColorPickerEvents,
}).make({
  init: () => initialPreviewColor,
  update: { ValueChanged: (_, { value }) => value },
  view: (h, value) => {
    const { title, description, className } = colorPreviewProps();
    return h.section
      .class("bg-card grid gap-4 rounded-lg border p-4")
      .children(
        h.div.children(
          h.h2.class("font-medium").children(title),
          h.p.class("text-muted-foreground text-sm").children(description),
        ),
        ColorPicker(h, {
          props: { className, value, locale: getLocale() },
          onEmit: (event) => event,
        }),
      );
  },
});
