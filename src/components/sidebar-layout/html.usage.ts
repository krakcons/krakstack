import type { Html } from "effect/ui/html";
import { LayoutDashboard, Users } from "@krak-stack/registry/lucide-effect";
import {
  SidebarLayout,
  SidebarPageHeader,
} from "@krak-stack/registry/sidebar-layout/html";

export const adminLayout = <Msg>(h: Html.H<Msg>, currentPath: string) =>
  SidebarLayout(h, {
    props: {
      currentPath,
      groups: [
        {
          label: "Navigation",
          items: [
            {
              label: "Dashboard",
              href: "/admin",
              icon: LayoutDashboard,
              exact: true,
            },
            { label: "Users", href: "/admin/users", icon: Users },
          ],
        },
      ],
    },
    slots: {
      sidebarHeader: h.strong.children("My App"),
      content: SidebarPageHeader(h, {
        props: { title: "Users", description: "Manage users" },
      }),
    },
  });
