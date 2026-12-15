import { AppBrand } from "@krak-stack/registry/app-brand/react";
import { Blocks } from "lucide-react";

export const Brand = () => (
  <a href="/">
    <AppBrand label="KrakStack" subtitle="Documentation" icon={Blocks} />
  </a>
);
