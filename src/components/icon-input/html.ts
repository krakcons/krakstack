import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Combobox, VirtualList } from "effect/ui/kit";
import { ExternalLink, Search } from "lucide";
import { buttonVariants } from "@/components/effectcn/button";
import {
  ComboboxButton,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPopup,
  ComboboxPositioner,
  ComboboxSearchInput,
} from "@/components/effectcn/combobox";
import { krakstackLocaleRead } from "@/components/krakstack-provider/html";
import { createLucideIcon } from "@/lib/lucide-effect";
import {
  iconifyCollectionUrl,
  iconInputBehaviours,
  iconInputLabels,
  IconInputMessage as Message,
  iconInputOptions,
  nextIconInput,
} from "./index";

export type { IconInputSharedProps as IconInputProps } from "./schema";
export type { IconInputMessages, IconInputMessageTranslations } from "./index";
const SearchIcon = createLucideIcon(Search);
const ExternalLinkIcon = createLucideIcon(ExternalLink);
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
      h.img.class("size-5 shrink-0 dark:invert").attrs({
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
          ComboboxButton(h, combo, { class: "w-8.5 justify-center px-0" })
            .attrs({ "aria-label": copy.select, title: value })
            .children(value ? icon(value) : SearchIcon(h)),
          ComboboxPositioner(h, combo).children(
            ComboboxPopup(h, combo, { class: "h-80 w-80 min-w-0" })
              .attr("aria-label", copy.select)
              .children(
                h.div.class("flex min-w-0 shrink-0 border-b").children(
                  ComboboxSearchInput(h, combo, {
                    placeholder: copy.searchPlaceholder,
                  }),
                ),
                (!model.query.trim() || results !== null) &&
                  ComboboxEmpty(h, combo).children(
                    h.div.class("grid place-items-center gap-2").children(
                      SearchIcon(h, { size: 20 }),
                      h.p.children(
                        model.query ? copy.empty : copy.searchPrompt,
                      ),
                      h.a
                        .class(buttonVariants({ variant: "link", size: "sm" }))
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
                        h.div.class("min-h-0 overflow-auto overscroll-contain"),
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
                                    "aria-setsize": String(combo.items.length),
                                  })
                                  .children(
                                    icon(value),
                                    h.span
                                      .class("flex-1 truncate")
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
        ),
    });
  },
});
