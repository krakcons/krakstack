import type { Html } from "effect/ui/html";
import { ColorPicker } from "@krak-stack/registry/color-picker/html";

export const accentColorField = <Msg>(h: Html.H<Msg>) =>
  ColorPicker(h, {
    props: {
      defaultValue: "#2563EB",
      name: "accent",
      "aria-label": "Accent color",
    },
  });
