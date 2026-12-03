import type { Html } from "effect/ui/html";
import { AppBrand } from "@krak-stack/registry/app-brand/html";

export const brand = <Msg>(h: Html.H<Msg>, imageSrc: string) =>
  h.a.attr("href", "/").children(
    AppBrand(h, {
      props: { label: "KrakStack", subtitle: "Documentation", imageSrc },
    }),
  );
