import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Blocks as BrandIcon } from "@krak-stack/registry/lucide-effect";
import { AppBrand } from "./.";
import { appBrandPreviewProps } from "../index.preview";

export const Preview = Html.component({
  name: "AppBrandPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    AppBrand(h, {
      props: appBrandPreviewProps(),
      slots: { icon: BrandIcon(h, { size: 16 }) },
    }),
});
