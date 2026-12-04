import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { AppBrand } from "@/components/app-brand/html";
import { appBrandPreviewProps } from "@/components/app-brand/index.preview";
import { SearchMenu } from "@/components/search-menu/html";
import { Blocks, FileText, LayoutGrid } from "@/lib/lucide-effect";
import { m } from "@/paraglide/messages";
import { getLocale } from "@/paraglide/runtime";
import { SidebarLayout, SidebarPageHeader } from "./html";
import { sidebarPreviewFrame, sidebarPreviewPath } from "./preview-classes";

const Message = UiSchema.TaggedEnum({ Picked: { id: Schema.String } }).annotate(
  { identifier: "SidebarLayoutPreviewMessage" },
);

export const Preview = Html.component({
  name: "SidebarLayoutPreview",
  model: Schema.String,
  message: Message,
}).make({
  init: () => sidebarPreviewPath,
  update: { Picked: (_, { id }) => id },
  view: (h, currentPath) => {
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
            currentPath,
            groups: [{ label, items }],
          },
          slots: {
            sidebarHeader: AppBrand(h, {
              props: { ...appBrandPreviewProps(), variant: "sidebar" },
              slots: { icon: Blocks(h, { size: 16 }) },
            }),
            headerActions: SearchMenu(h, {
              props: {
                locale: getLocale(),
                enableShortcut: false,
                groups: [
                  {
                    heading: label,
                    items: items.map(({ href, label }) => ({
                      id: href,
                      label,
                    })),
                  },
                ],
              },
              onEmit: { Selected: Message.Picked },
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
