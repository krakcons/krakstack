import { Blocks, FileText, LayoutGrid } from "lucide-react";
import { appBrandPreviewProps } from "@/components/app-brand/index.preview";
import { AppBrand } from "@/components/app-brand/react";
import { m } from "@/paraglide/messages";
import { SidebarLayout, SidebarPageHeader } from "./react";
import { sidebarPreviewFrame, sidebarPreviewPath } from "./preview-classes";

export const Preview = () => (
  <div
    className={`${sidebarPreviewFrame} [&_[data-slot=sidebar-container]]:absolute [&_[data-slot=sidebar-container]]:h-full [&_main>div>header]:static [&>[data-slot=sidebar-wrapper]]:h-full [&>[data-slot=sidebar-wrapper]]:min-h-0`}
  >
    <SidebarLayout
      sidebarHeader={
        <AppBrand {...appBrandPreviewProps()} variant="sidebar" icon={Blocks} />
      }
      groups={[
        {
          label: m.home_nav_docs,
          items: [
            {
              label: m.home_nav_docs,
              href: "/docs",
              exact: true,
              icon: FileText,
            },
            {
              label: m.home_browse_registry,
              href: sidebarPreviewPath,
              exact: true,
              icon: LayoutGrid,
            },
          ],
        },
      ]}
    >
      <SidebarPageHeader
        title={m.krakstack_packages_heading()}
        description={m.home_capability_install_description()}
      />
    </SidebarLayout>
  </div>
);
