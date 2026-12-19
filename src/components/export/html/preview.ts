import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { previewData } from "../index.preview";
import { ExportButton } from "./index";

export const Preview = Html.component({
  name: "ExportButtonPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: {},
  view: (h) =>
    ExportButton(h, {
      props: { locale: getLocale(), data: previewData, fileName: "example" },
    }),
});
