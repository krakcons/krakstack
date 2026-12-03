import { m } from "@/paraglide/messages";
export const searchMenuExample = () =>
  ({
    heading: m.app_name(),
    items: [
      { id: "docs", label: m.home_nav_docs(), icon: "book" },
      {
        id: "packages",
        label: m.krakstack_packages_heading(),
        icon: "package",
      },
    ],
  }) as const;
