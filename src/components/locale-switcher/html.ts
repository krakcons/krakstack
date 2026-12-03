import { Html } from "effect/ui/html";
import { Menu } from "effect/ui/kit";
import { Languages } from "lucide";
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
import {
  LocaleSwitcherMessage as Message,
  localeMessages,
  localeSwitcherBehaviours,
  localeSwitcherOptions,
} from "./index";

export { locales } from "./index";
export type {
  LocaleSwitcherProps,
  LocaleSwitcherMessages,
  LocaleSwitcherMessageTranslations,
} from "./schema";
const LanguagesIcon = createLucideIcon(Languages);

export const LocaleSwitcher = Html.component({
  ...localeSwitcherOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...localeSwitcherBehaviours,
  view: (h, open) => {
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const labels = localeMessages(locale, h.props.messages);
    const items = (
      h.props.locales ??
      h.reads.localeConfig?.locales ?? ["en"]
    ).map((value) => ({
      value,
      label: labels.localeName(value),
      checked: value === locale,
    }));
    return Menu(h, {
      props: { open, items },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value }) =>
          value !== locale && items.some((item) => item.value === value)
            ? Message.Picked({ locale: value })
            : undefined,
        Highlighted: () => undefined,
        RequestedQuery: () => undefined,
        Settled: () => undefined,
      },
      view: (menu) =>
        h.div.children(
          MenuTrigger(h, menu, { size: "icon" })
            .attr("aria-label", labels.title)
            .children(LanguagesIcon(h, { size: 16 })),
          MenuPositioner(h, menu, { class: "z-50" }).children(
            MenuPopup(h, menu, {
              class: "w-32 min-w-0 motion-reduce:transition-none",
            }).children(
              MenuGroup(h, menu, { group: "locales" }).children(
                MenuLabel(h, menu, { group: "locales" }).children(labels.title),
                MenuRadioGroup(h, menu, { label: labels.title }).children(
                  ...items.map(({ value, label }) =>
                    MenuRadioItem(h, menu, {
                      value,
                      closeOnClick: true,
                    }).children(label),
                  ),
                ),
              ),
            ),
          ),
        ),
    });
  },
});
