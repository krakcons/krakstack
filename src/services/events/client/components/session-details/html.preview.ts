import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { getLocale } from "@/paraglide/runtime";
import { SessionDetailsView } from "./html";
import { sessionDetailsPreview } from "./index.preview";

export const Preview = Html.component({
  name: "SessionDetailsPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    SessionDetailsView(h, { props: sessionDetailsPreview(getLocale()) }),
});
