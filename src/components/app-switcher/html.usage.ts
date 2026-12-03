import type { Html } from "effect/ui/html";
import { AppSwitcher } from "@krak-stack/registry/app-switcher/html";

export const appMenu = <Msg>(h: Html.H<Msg>) =>
  AppSwitcher(h, {
    props: {
      currentApp: "learning",
      items: [
        {
          id: "learning",
          label: "Learning",
          href: "https://learning.example.org",
        },
        {
          id: "courses",
          label: "Courses",
          href: "https://courses.example.org",
        },
      ],
    },
  });
