import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { EventsTableView } from "./html";
import { eventsPreview } from "./index.preview";

export const Preview = Html.component({
  name: "EventsTablePreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => EventsTableView(h, { props: eventsPreview(getLocale()) }),
});
