import { getLocale } from "@/paraglide/runtime";
import { sessionDetailsPreview } from "../index.preview";
import { SessionDetailsView } from "./.";

export const Preview = () => (
  <SessionDetailsView {...sessionDetailsPreview(getLocale())} />
);
