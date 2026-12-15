import { Blocks } from "lucide-react";
import { appBrandPreviewProps } from "../index.preview";
import { AppBrand } from "./.";

export const Preview = () => (
  <AppBrand icon={Blocks} {...appBrandPreviewProps()} />
);
