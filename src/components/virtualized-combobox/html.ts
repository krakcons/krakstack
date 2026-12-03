import { Html } from "effect/ui/html";
import { Combobox, VirtualList } from "effect/ui/kit";
import {
  ComboboxButton,
  ComboboxClear,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxSearchInput,
} from "@/components/effectcn/combobox";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { resolveVirtualizedComboboxClasses } from "./classes";
import {
  selectedLabel,
  selectionEntries,
  selectionId,
  selectionIds,
  VirtualizedComboboxMessage as Message,
  virtualizedComboboxBehaviours,
  virtualizedComboboxMessages,
  virtualizedComboboxOptions,
} from "./index";

export type {
  VirtualizedComboboxOption,
  VirtualizedComboboxProps,
} from "./schema";

const rowHeight = 36;
const visibleRows = 8;
const itemKey = (value: string) => `item:${value}`;

export const VirtualizedCombobox = Html.component({
  ...virtualizedComboboxOptions,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...virtualizedComboboxBehaviours,
  view: (h, model) => {
    const virtualizedComboboxClasses = resolveVirtualizedComboboxClasses(
      h.props.classes,
    );
    const props = h.props;
    const locale = props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const labels = virtualizedComboboxMessages(locale, props.messages);
    const value = props.multiple
      ? props.value.map((item) => item.value)
      : (props.value?.value ?? null);
    const selected = new Set(selectionIds(value));
    return Combobox(h, {
      props: {
        open: props.open ?? model.open,
        inputValue: props.searchValue ?? model.searchValue,
        items: props.items,
        value,
        locale,
        multiple: props.multiple,
        filter: props.filter,
        disabled: props.disabled,
        id: props.triggerId,
        sideOffset: 6,
        inputInPopup: true,
        virtualized: true,
      },
      onEmit: {
        RequestedOpen: () => Message.OpenChanged({ open: true }),
        RequestedClose: () => Message.OpenChanged({ open: false }),
        RequestedInputValue: ({ inputValue }) =>
          Message.SearchChanged({ searchValue: inputValue }),
        Picked: ({ value }) =>
          Message.ValueChanged({
            value: props.multiple ? selectionIds(value) : selectionId(value),
          }),
        Highlighted: ({ reason, value }) =>
          reason === "keyboard" && value !== null
            ? Message.Highlighted({ value })
            : undefined,
        Settled: () => undefined,
      },
      view: (combo) => {
        const entries = selectionEntries(
          combo.items,
          selected,
          props.multiple === true,
          labels,
        );
        const keys = entries.map((entry) =>
          entry.kind === "group"
            ? `group:${entry.key}`
            : itemKey(entry.item.value),
        );
        const highlight =
          model.highlight && keys.includes(itemKey(model.highlight.value))
            ? model.highlight
            : undefined;
        return h.div.class("relative min-w-0").children(
          ComboboxButton(h, combo, {
            class: "w-full min-w-0 aria-invalid:border-destructive",
            value:
              props.triggerLabel ??
              selectedLabel(props.value, props.placeholder),
            valueClass: selected.size > 0 ? "pr-7" : undefined,
          }).attrs({
            "aria-label": props.ariaLabel,
            "aria-invalid": props.ariaInvalid ? "true" : undefined,
          }),
          selected.size > 0 &&
            ComboboxClear(h, combo, {
              class: "absolute right-7 top-1/2 -translate-y-1/2",
            })?.attrs({ "aria-label": labels.clear, tabindex: "0" }),
          // Only the inner popup should paint a background, not the native popover.
          ComboboxPositioner(h, combo, {
            class: "overflow-visible border-0 bg-transparent p-0 text-inherit",
          }).children(
            ComboboxPopup(h, combo, { class: props.contentClassName })
              .attr("aria-label", props.ariaLabel)
              .children(
                ComboboxSearchInput(h, combo, {
                  placeholder: labels.search,
                }),
                ComboboxEmpty(h, combo).children(props.emptyLabel),
                // The registry's standalone list scrolls itself. Keep the single
                // scrolling viewport here so the virtualizer still owns row offsets.
                VirtualList(h, {
                  props: {
                    count: entries.length,
                    itemSize: rowHeight,
                    measure: false,
                    keys,
                    initialCount: visibleRows,
                    overscan: 8,
                    scrollTo: highlight && {
                      target: { _tag: "Key", key: itemKey(highlight.value) },
                      id: `${highlight.id}:${highlight.value}`,
                      align: "nearest",
                    },
                  },
                  view: (list) =>
                    list
                      .viewport(
                        h.div.class("min-h-0 overflow-auto overscroll-contain"),
                      )
                      .attr("style", `max-height:${rowHeight * visibleRows}px`)
                      // The input retains focus and owns keyboard navigation.
                      .attr("tabindex", "-1")
                      .children(
                        list.list(combo.list(h.div)).children(
                          ...list.items.map((index) => {
                            const entry = entries[index]!;
                            const element = h.div.key(keys[index]!);
                            if (entry.kind === "group") {
                              return list
                                .item({
                                  element: element.attr("role", "presentation"),
                                  index,
                                })
                                .class(
                                  "text-muted-foreground px-2 pt-3 text-xs",
                                )
                                .children(entry.label);
                            }
                            const { value, label } = entry.item;
                            return list
                              .item({
                                element: element.attr("role", "presentation"),
                                index,
                              })
                              .children(
                                ComboboxItem(h, combo, {
                                  class: "mx-1 h-full",
                                  value,
                                })
                                  .attrs({
                                    "aria-posinset": String(entry.index + 1),
                                    "aria-setsize": String(combo.items.length),
                                  })
                                  .children(
                                    h.span
                                      .class(
                                        virtualizedComboboxClasses.itemLabel,
                                      )
                                      .children(label),
                                    ComboboxItemIndicator(h, combo, { value }),
                                  ),
                              );
                          }),
                        ),
                      ),
                }),
              ),
          ),
        );
      },
    });
  },
});
