import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Combobox, VirtualList } from "effect/ui/kit";
import { buttonVariants } from "@/components/effectcn/button";
import {
  ComboboxEmpty,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxSearchInput,
} from "@/components/effectcn/combobox";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import {
  ExternalLink as ExternalLinkIcon,
  Search as SearchIcon,
} from "@/lib/lucide-effect";
import {
  iconifyCollectionUrl,
  iconInputBehaviours,
  iconInputLabels,
  IconInputMessage as Message,
  iconInputOptions,
  nextIconInput,
} from "../index";

export type { IconInputSharedProps as IconInputProps } from "../schema";
export type { IconInputMessages, IconInputMessageTranslations } from "../index";
const Events = UiSchema.TaggedEnum({
  ValueChanged: { value: Schema.String },
}).annotate({ identifier: "IconInputEvents" });

export const IconInput = Html.component({
  ...iconInputOptions,
  events: Events,
  reads: { localeConfig: krakstackLocaleRead },
}).make({
  ...iconInputBehaviours,
  update: ($, message) => {
    if ($.props.disabled) return $.model;
    const next = nextIconInput($.model, message);
    return message._tag === "Picked"
      ? $.set(next).emit(Events.ValueChanged({ value: message.value }))
      : next;
  },
  view: (h, model) => {
    const { collection = "lucide", disabled, id, messages, value } = h.props;
    const locale = h.props.locale ?? h.reads.localeConfig?.locale ?? "en";
    const copy = iconInputLabels(locale, messages);
    const results =
      model.results?.collection === collection ? model.results : null;
    const items = (results?.icons ?? []).map((icon) => ({
      label: icon,
      value: icon,
    }));
    const icon = (name: string) =>
      h.img.class("block size-5 shrink-0 object-contain dark:invert").attrs({
        src: `https://api.iconify.design/${encodeURIComponent(collection)}/${encodeURIComponent(name)}.svg`,
        alt: "",
        loading: "lazy",
        "aria-hidden": "true",
      });
    return Combobox(h, {
      props: {
        id,
        disabled,
        locale,
        items,
        filteredItems: items,
        value: value || null,
        open: model.open,
        inputValue: model.query,
        inputInPopup: true,
        virtualized: true,
        side: "bottom",
        align: "start",
        sideOffset: 6,
      },
      onEmit: {
        RequestedOpen: () => Message.OpenChanged({ open: true }),
        RequestedClose: () => Message.OpenChanged({ open: false }),
        RequestedInputValue: ({ inputValue }) =>
          Message.Searched({ query: inputValue }),
        Picked: ({ value }) =>
          typeof value === "string" ? Message.Picked({ value }) : undefined,
        Highlighted: ({ reason, value }) =>
          reason === "keyboard" && value !== null
            ? Message.Highlighted({ value })
            : undefined,
        Settled: () => undefined,
      },
      view: (combo) =>
        h.div.children(
          combo
            .trigger(
              h.button.class(
                buttonVariants({
                  variant: "outline",
                  size: "icon",
                  class: "overflow-hidden data-[popup-open]:bg-accent",
                }),
              ),
            )
            .attrs({ "aria-label": copy.select, title: value })
            .children(value ? icon(value) : SearchIcon(h)),
          ComboboxPositioner(h, combo).children(
            ComboboxPopup(h, combo, { class: "h-80 w-80 min-w-0" })
              .attr("aria-label", copy.select)
              .children(
                ComboboxSearchInput(h, combo, {
                  placeholder: copy.searchPlaceholder,
                }),
                (!model.query.trim() || results !== null) &&
                  ComboboxEmpty(h, combo, {
                    class:
                      "grid min-h-0 flex-1 place-items-center overflow-auto",
                  }).children(
                    h.div
                      .class("grid place-items-center gap-2 text-center")
                      .children(
                        SearchIcon(h, { size: 20 }),
                        h.p.children(
                          model.query ? copy.empty : copy.searchPrompt,
                        ),
                        h.a
                          .class(
                            buttonVariants({
                              variant: "link",
                              size: "sm",
                              class: "text-primary",
                            }),
                          )
                          .attrs({
                            href: iconifyCollectionUrl(collection),
                            rel: "noreferrer",
                            target: "_blank",
                          })
                          .children(
                            copy.browse,
                            ExternalLinkIcon(h, { size: 12 }),
                          ),
                      ),
                  ),
                combo.items.length > 0 &&
                  VirtualList(h, {
                    props: {
                      count: combo.items.length,
                      keys: combo.items.map(({ value }) => value),
                      itemSize: 36,
                      initialCount: 8,
                      overscan: 6,
                      measure: false,
                      scrollTo:
                        model.highlight &&
                        items.some(
                          ({ value }) => value === model.highlight?.value,
                        )
                          ? {
                              target: {
                                _tag: "Key",
                                key: model.highlight.value,
                              },
                              id: `${model.highlight.value}:${model.highlight.revision}`,
                              align: "nearest",
                            }
                          : undefined,
                    },
                    view: (list) =>
                      list
                        .viewport(
                          h.div.class(
                            "min-h-0 flex-1 overflow-auto overscroll-contain",
                          ),
                        )
                        .attr("tabindex", "-1")
                        .children(
                          list.list(combo.list(h.div)).children(
                            ...list.items.map((index) => {
                              const { value, label } = combo.items[index]!;
                              return list
                                .item({
                                  element: h.div
                                    .key(value)
                                    .attr("role", "presentation"),
                                  index,
                                })
                                .children(
                                  ComboboxItem(h, combo, {
                                    class: "h-full",
                                    value,
                                  })
                                    .attrs({
                                      "aria-posinset": String(index + 1),
                                      "aria-setsize": String(
                                        combo.items.length,
                                      ),
                                    })
                                    .children(
                                      icon(value),
                                      h.span
                                        .class("min-w-0 flex-1 truncate")
                                        .children(label),
                                      ComboboxItemIndicator(h, combo, {
                                        value,
                                      }),
                                    ),
                                );
                            }),
                          ),
                        ),
                  }),
              ),
          ),
        ),
    });
  },
});
