import { Html } from "effect/ui/html";
import { Combobox, VirtualList } from "effect/ui/kit";
import { buttonVariants } from "@/components/effectcn/button";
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
import {
  resolveVirtualizedComboboxClasses,
  virtualizedComboboxDetailHeight,
  virtualizedComboboxGroupHeight,
} from "../classes";
import {
  selectedLabel,
  selectionEntries,
  selectionId,
  selectionIds,
  VirtualizedComboboxMessage as Message,
  virtualizedComboboxBehaviours,
  virtualizedComboboxMessages,
  virtualizedComboboxOptions,
} from "../index";

export type {
  VirtualizedComboboxOption,
  VirtualizedComboboxProps,
} from "../schema";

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
    const optionsByValue = new Map(
      props.items.map((item) => [item.value, item]),
    );
    const rowHeight =
      props.itemHeight ??
      (props.items.some(
        ({ description, imageSrc, icon }) => description || imageSrc || icon,
      )
        ? virtualizedComboboxDetailHeight
        : 36);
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
        items: props.items.map(({ value, label }) => ({ value, label })),
        value,
        locale,
        multiple: props.multiple,
        filter: props.filter,
        disabled: props.disabled,
        id: props.triggerId,
        placeholder: props.triggerLabel ?? props.placeholder,
        align: "start",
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
          (props.triggerIcon ||
          props.triggerLabel !== undefined ||
          [...selected].some((value) => !optionsByValue.has(value))
            ? combo
                .trigger(
                  h.button.class(
                    buttonVariants({
                      variant: "outline",
                      class: !props.triggerIcon
                        ? "w-full min-w-0 justify-start aria-invalid:border-destructive"
                        : undefined,
                    }),
                  ),
                )
                .children(
                  props.triggerIcon?.(h, { size: 16 }),
                  h.span
                    .class(
                      "truncate",
                      !props.triggerIcon && selected.size > 0 && "pr-7",
                    )
                    .children(
                      props.triggerLabel ??
                        selectedLabel(props.value, props.placeholder),
                    ),
                )
            : ComboboxButton(h, combo, {
                class:
                  selected.size > 0
                    ? "w-full min-w-0 gap-8 aria-invalid:border-destructive"
                    : "w-full min-w-0 aria-invalid:border-destructive",
              })
          ).attrs({
            "aria-label": props.ariaLabel,
            "aria-invalid": props.ariaInvalid ? "true" : undefined,
          }),
          !props.triggerIcon &&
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
                    sizes: entries.some(({ kind }) => kind === "group")
                      ? entries.map(({ kind }) =>
                          kind === "group"
                            ? virtualizedComboboxGroupHeight
                            : rowHeight,
                        )
                      : undefined,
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
                        h.div.class(
                          "min-h-0 overflow-auto overscroll-contain py-1",
                        ),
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
                                .class("px-1")
                                .children(
                                  h.div
                                    .class(
                                      virtualizedComboboxClasses.groupLabel,
                                    )
                                    .children(entry.label),
                                );
                            }
                            const { value, label } = entry.item;
                            const details = optionsByValue.get(value);
                            const image =
                              details?.imageSrc &&
                              !model.failedImages.includes(details.imageSrc)
                                ? details.imageSrc
                                : undefined;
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
                                        virtualizedComboboxClasses.itemContent,
                                      )
                                      .children(
                                        (image || details?.icon) &&
                                          h.span
                                            .attr("aria-hidden", "true")
                                            .class(
                                              virtualizedComboboxClasses.itemMedia,
                                            )
                                            .children(
                                              image
                                                ? h.img
                                                    .attrs({
                                                      src: image,
                                                      alt: "",
                                                      loading: "lazy",
                                                    })
                                                    .class(
                                                      virtualizedComboboxClasses.itemImage,
                                                    )
                                                    .on(
                                                      "error",
                                                      Message.ImageFailed({
                                                        src: image,
                                                      }),
                                                    )
                                                : details?.icon?.(h, {
                                                    size: 16,
                                                  }),
                                            ),
                                        h.span
                                          .class("min-w-0 flex-1")
                                          .children(
                                            h.span
                                              .class(
                                                `block ${virtualizedComboboxClasses.itemLabel}`,
                                              )
                                              .children(label),
                                            details?.description &&
                                              h.span
                                                .class(
                                                  virtualizedComboboxClasses.itemDescription,
                                                )
                                                .children(details.description),
                                          ),
                                      ),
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
