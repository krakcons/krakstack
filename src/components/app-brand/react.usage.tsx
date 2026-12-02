import { AppBrand } from "@krak-stack/registry/app-brand/react";
import { Blocks } from "lucide-react";

export const Brand = () => (
  <AppBrand to="/" label="KrakStack" subtitle="Documentation" icon={Blocks} />
);
