import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { m } from "@/paraglide/messages";
import { SidebarPageHeader } from "./html";

export const Preview = Html.component({
  name: "SidebarLayoutPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) =>
    SidebarPageHeader(h, {
      props: {
        title: m.krakstack_packages_heading(),
        description: m.home_capability_install_description(),
      },
      slots: {
        actions: h.span
          .class("rounded border px-2 py-0.5 text-xs font-medium")
          .children(m.registry_new()),
      },
    }),
});
