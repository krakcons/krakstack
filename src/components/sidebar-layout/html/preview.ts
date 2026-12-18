import { Schema } from "effect";
import { Html } from "effect/ui/html";
import { AppBrand } from "@/components/app-brand/html";
import { appBrandPreviewProps } from "@/components/app-brand/index.preview";
import {
  Blocks,
  FileText,
  LayoutGrid,
} from "@krak-stack/registry/lucide-effect";
import { m } from "@/paraglide/messages";
import { SidebarLayout, SidebarPageHeader } from "./.";
import { sidebarPreviewFrame, sidebarPreviewPath } from "../preview-classes";

export const Preview = Html.component({
  name: "SidebarLayoutPreview",
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: () => null,
  view: (h) => {
    const label = m.home_nav_docs();
    const items = [
      { label, href: "/docs", exact: true, icon: FileText },
      {
        label: m.home_browse_registry(),
        href: sidebarPreviewPath,
        exact: true,
        icon: LayoutGrid,
      },
    ];
    return h.div
      .class(
        `${sidebarPreviewFrame} [&>div]:h-full [&>div]:min-h-0 [&_aside]:h-full`,
      )
      .children(
        SidebarLayout(h, {
          props: {
            currentPath: sidebarPreviewPath,
            groups: [{ label, items }],
            enableShortcut: false,
          },
          slots: {
            sidebarHeader: AppBrand(h, {
              props: { ...appBrandPreviewProps(), variant: "sidebar" },
              slots: { icon: Blocks(h, { size: 16 }) },
            }),
            content: SidebarPageHeader(h, {
              props: {
                title: m.krakstack_packages_heading(),
                description: m.home_capability_install_description(),
              },
            }),
          },
        }),
      );
  },
});
