import { Blocks } from "lucide-react";
import { m } from "@/paraglide/messages";
import { AppBrand } from "./react";

export const Preview = () => (
  <AppBrand
    to={null}
    icon={Blocks}
    label="KrakStack"
    subtitle={m.home_nav_docs()}
  />
);
