import { getLocale } from "@/paraglide/runtime";
import { sessionDetailsPreview } from "./index.preview";
import { SessionDetailsView } from "./react";

export const Preview = () => (
  <SessionDetailsView {...sessionDetailsPreview(getLocale())} />
);
