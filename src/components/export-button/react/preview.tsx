import { getLocale } from "@/paraglide/runtime";
import { previewData } from "../index.preview";
import { ExportButton } from "./index";

export const Preview = () => (
  <ExportButton locale={getLocale()} data={previewData} fileName="example" />
);
