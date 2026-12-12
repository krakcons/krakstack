import { getLocale } from "@/paraglide/runtime";
import { EventsTableView } from "./react";
import { eventsPreview } from "./index.preview";

export const Preview = () => (
  <EventsTableView {...eventsPreview(getLocale())} />
);
