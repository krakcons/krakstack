import {
  SidebarLayout,
  SidebarPageHeader,
  type NavGroup,
} from "@krak-stack/registry/sidebar-layout/react";
import { LayoutDashboard, Users } from "lucide-react";

const groups: NavGroup[] = [
  {
    label: () => "Navigation",
    items: [
      {
        label: () => "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
        exact: true,
      },
      { label: () => "Users", href: "/admin/users", icon: Users },
    ],
  },
];

export const AdminLayout = () => (
  <SidebarLayout groups={groups} sidebarHeader={<strong>My App</strong>}>
    <SidebarPageHeader title="Users" description="Manage users" />
  </SidebarLayout>
);
