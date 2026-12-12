import { getLocale } from "@/paraglide/runtime";
import { SessionsTableView } from "./react";
import { sessionsPreview } from "./index.preview";

export const Preview = () => (
  <SessionsTableView {...sessionsPreview(getLocale())} />
);
