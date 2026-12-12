import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { SessionsTableView } from "./html";
import { sessionsPreview } from "./index.preview";

export const Preview = Html.component({
  name: "SessionsTablePreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => SessionsTableView(h, { props: sessionsPreview(getLocale()) }),
});
