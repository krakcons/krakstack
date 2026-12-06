import { AssetsAccess } from "@krak-stack/assets/access";
import { AccessTable } from "@krak-stack/registry/access/table/html";
import { Html } from "effect/ui/html";

export const Example = Html.component({ name: "AccessExample" }).make({
  view: (h) =>
    AccessTable(h, { props: { access: AssetsAccess, locale: "en" } }),
});
