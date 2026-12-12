import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { AccessTable } from "./html";
import { example } from "./index.preview";

export const Preview = Html.component({
  name: "AccessTablePreview",
  props: Schema.Struct({ locale: Schema.Literals(["en", "fr"]) }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => AccessTable(h, { props: example(h.props.locale) }),
});
