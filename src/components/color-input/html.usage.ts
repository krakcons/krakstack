import type { Html } from "effect/ui/html";
import { ColorInput } from "@krak-stack/registry/color-input/html";

export const accentColorField = <Msg>(h: Html.H<Msg>) =>
  ColorInput(h, {
    props: {
      defaultValue: "#2563EB",
      name: "accent",
      "aria-label": "Accent color",
    },
  });
