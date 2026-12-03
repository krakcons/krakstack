import { Blocks } from "lucide-react";
import { appBrandPreviewProps } from "./index.preview";
import { AppBrand } from "./react";

export const Preview = () => (
  <AppBrand icon={Blocks} {...appBrandPreviewProps()} />
);
