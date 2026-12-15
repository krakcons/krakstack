import { AssetsAccess } from "@krak-stack/registry/assets/access";
import { AccessTable } from "@krak-stack/registry/access/table/html";
import { Schema } from "effect";
import { Html } from "effect/ui/html";

export const Example = Html.component({
  name: "AccessExample",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    AccessTable(h, { props: { access: AssetsAccess, locale: "en" } }),
});
