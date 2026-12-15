import { getLocale } from "@/paraglide/runtime";
import { SessionsTableView } from "./.";
import { sessionsPreview } from "../index.preview";

export const Preview = () => (
  <SessionsTableView {...sessionsPreview(getLocale())} />
);
