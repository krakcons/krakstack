import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { Blocks } from "lucide";
import { createLucideIcon } from "@/lib/lucide-effect";
import { AppBrand } from "./html";
import { appBrandPreviewProps } from "./index.preview";

const BrandIcon = createLucideIcon(Blocks);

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
