import { cn } from "@/lib/utils";
import { m } from "@/paraglide/messages";
import "./krakstack-logo.css";

export const krakstackProducts = {
  registry: { name: m.app_name, accent: "light-dark(#005bba, #64b7ff)" },
  auth: { name: m.brand_auth, accent: "light-dark(#6d36c8, #bc99ff)" },
  uptime: { name: m.brand_uptime, accent: "light-dark(#007551, #4be9ab)" },
  template: { name: m.brand_template, accent: "light-dark(#b4440c, #ff9d5d)" },
};

export const KrakstackLogo = ({
  product,
  productLabelClassName,
}: {
  product?: { name: () => string; accent: string };
  productLabelClassName?: string;
}) => (
  <span className="inline-flex items-center gap-[0.32em] align-middle font-sans leading-none font-bold tracking-[-0.045em] text-nowrap">
    <span
      aria-hidden="true"
      className="krakstack-mark size-[1.1em] shrink-0"
      style={{ color: product?.accent }}
    />
    <span className="inline-flex items-center gap-[0.2em]">
      <span>KrakStack</span>
      {product && (
        <span
          className={cn(
            "translate-y-[0.07em] text-[0.85em]",
            productLabelClassName,
          )}
          style={{ color: product.accent }}
        >
          {" "}
          {product.name()}
        </span>
      )}
    </span>
  </span>
);
