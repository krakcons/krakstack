import { Html } from "effect/ui/html";
import { Select } from "effect/ui/kit";
import { SquarePen } from "lucide";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectList,
  SelectPopup,
  SelectPositioner,
  SelectScrollDownArrow,
  SelectScrollUpArrow,
  SelectTrigger,
  SelectValue,
} from "@/components/effectcn/select";
import { createLucideIcon } from "@/lib/lucide-effect";
import { resolveEditingLocaleSwitcherClasses } from "./classes";
import {
  EditingLocaleSwitcherMessage as Message,
  editingLocaleMessages,
  editingLocaleSwitcherBehaviours,
  editingLocaleSwitcherOptions,
} from "./index";

export { editingLocales } from "./index";
export type {
  EditingLocaleSwitcherProps,
  EditingLocaleSwitcherMessages,
  EditingLocaleSwitcherMessageTranslations,
} from "./schema";
export type EditingLocale = string;
const EditIcon = createLucideIcon(SquarePen);

export const EditingLocaleSwitcher = Html.component({
  ...editingLocaleSwitcherOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...editingLocaleSwitcherBehaviours,
  view: (h, open) => {
    const editingLocaleSwitcherClasses = resolveEditingLocaleSwitcherClasses(
      h.props.classes,
    );
    const { value, locale, locales, messages } = h.props;
    const labels = editingLocaleMessages(
      locale ?? h.reads.localeConfig?.locale,
      messages,
    );
    const items = (locales ?? h.reads.localeConfig?.locales ?? ["en"]).map(
      (value) => ({ value, label: labels.localeName(value) }),
    );
    return Select(h, {
      props: { open, items, value },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
        Picked: ({ value: picked }) => {
          const item = items.find((item) => item.value === picked);
          return item && Message.Picked({ value: item.value });
        },
        Settled: () => undefined,
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select, { class: editingLocaleSwitcherClasses.root })
            .attr("aria-label", labels.label)
            .children(
              EditIcon(h, { size: 16, className: "sm:hidden" }),
              h.span
                .class("text-muted-foreground sr-only sm:not-sr-only")
                .children(labels.label),
              SelectValue(h, select, { class: "flex-1" }),
              SelectIcon(h, select),
            ),
          SelectPositioner(h, select).children(
            SelectPopup(h, select, {
              class: "motion-reduce:transition-none",
            }).children(
              SelectScrollUpArrow(h, select),
              SelectList(h, select).children(
                ...items.map(({ value, label }) =>
                  SelectItem(h, select, { value }).children(
                    SelectItemText(h, select).children(label),
                    SelectItemIndicator(h, select, { value }),
                  ),
                ),
              ),
              SelectScrollDownArrow(h, select),
            ),
          ),
        ),
    });
  },
});
