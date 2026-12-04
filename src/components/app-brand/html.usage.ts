import type { Html } from "effect/ui/html";
import { AppBrand } from "@krak-stack/registry/app-brand/html";
import { Blocks } from "@krak-stack/registry/lucide-effect";

export const brand = <Msg>(h: Html.H<Msg>) =>
  h.a.attr("href", "/").children(
    AppBrand(h, {
      props: { label: "KrakStack", subtitle: "Documentation" },
      slots: { icon: Blocks(h, { size: 16 }) },
    }),
  );
