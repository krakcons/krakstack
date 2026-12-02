import { AppSwitcher } from "@krak-stack/registry/app-switcher/react";

export const AppMenu = () => (
  <AppSwitcher
    currentApp="learning"
    items={[
      {
        id: "learning",
        label: "Learning",
        href: "https://learning.example.org",
      },
      { id: "courses", label: "Courses", href: "https://courses.example.org" },
    ]}
  />
);
