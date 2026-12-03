import { Html } from "effect/ui/html";
import { Menu } from "effect/ui/kit";
import { Monitor, Moon, Sun } from "lucide";
import {
  MenuGroup,
  MenuLabel,
  MenuPopup,
  MenuPositioner,
  MenuRadioItem,
  MenuRadioGroup,
  MenuTrigger,
} from "@/components/effectcn/menu";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import { cn } from "@/lib/utils";
import {
  ThemeSwitcherMessage as Message,
  themeMessages,
  themeSwitcherBehaviours,
  themeSwitcherOptions,
} from "./index";
import { themes } from "./schema";
export { themes } from "./schema";
export type {
  Theme,
  ThemeSwitcherProps,
  ThemeSwitcherMessageTranslations,
  ThemeSwitcherMessages,
} from "./schema";

const icons = {
  light: createLucideIcon(Sun),
  dark: createLucideIcon(Moon),
  system: createLucideIcon(Monitor),
};
export const ThemeSwitcher = Html.component({
  ...themeSwitcherOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...themeSwitcherBehaviours,
  view: (h, open) => {
    const {
      value,
      options = themes,
      messages,
      locale,
      className,
      contentClassName,
    } = h.props;
    const copy = themeMessages(
      locale ?? h.reads.localeConfig?.locale,
      messages,
    );
    const items = options.map((theme) => ({
      value: theme,
      label: copy[theme] ?? theme,
      checked: theme === value,
    }));
    return Menu(h, {
      props: { open, items },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value: picked }) => {
          const theme = options.find((theme) => theme === picked);
          return theme && theme !== value
            ? Message.Picked({ value: theme })
            : undefined;
        },
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu, { class: className, size: "icon" })
            .attr("aria-label", copy.title)
            .children(
              icons.light(h, {
                className: "hidden [[data-theme=light]_&]:block",
              }),
              icons.dark(h, {
                className: "hidden [[data-theme=dark]_&]:block",
              }),
              icons.system(h, {
                className:
                  "[[data-theme=dark]_&]:hidden [[data-theme=light]_&]:hidden",
              }),
            ),
          MenuPositioner(h, menu, { class: "z-50" }).children(
            MenuPopup(h, menu, {
              class: cn(
                "w-32 min-w-0 motion-reduce:transition-none",
                contentClassName,
              ),
            }).children(
              MenuGroup(h, menu, { group: "themes" }).children(
                MenuLabel(h, menu, { group: "themes" }).children(copy.title),
                MenuRadioGroup(h, menu, { label: copy.title }).children(
                  ...items.map(({ value, label }) =>
                    MenuRadioItem(h, menu, {
                      value,
                      closeOnClick: true,
                    }).children(
                      icons[value](h, { size: 16 }),
                      h.span.class("flex-1").children(label),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
    });
  },
});
